import Link from "next/link";
import { redirect, notFound } from "next/navigation";

import { serverGet } from "../../../../lib/server-api";

function formatDate(value) {
  if (!value) return "-";
  return String(value).slice(0, 10);
}

function formatLabel(value) {
  return String(value)
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/^./, (char) => char.toUpperCase());
}

function displayValue(value) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  if (Array.isArray(value)) {
    return value.length ? value.join(", ") : "None";
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

function InfoCard({ title, children }) {
  return (
    <section
      className="panel"
      style={{
        padding: 20,
        borderRadius: 12,
      }}
    >
      <h2
        style={{
          fontSize: 16,
          fontWeight: 700,
          marginBottom: 18,
        }}
      >
        {title}
      </h2>

      {children}
    </section>
  );
}

function DataGrid({ data, exclude = [] }) {
  if (!data || typeof data !== "object") {
    return (
      <p style={{ color: "#9CA3AF", fontSize: 13 }}>
        Data belum tersedia.
      </p>
    );
  }

  const entries = Object.entries(data).filter(
    ([key]) => !exclude.includes(key)
  );

  if (!entries.length) {
    return (
      <p style={{ color: "#9CA3AF", fontSize: 13 }}>
        Data belum tersedia.
      </p>
    );
  }

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
        gap: 12,
      }}
    >
      {entries.map(([key, value]) => (
        <div
          key={key}
          style={{
            background: "#17191A",
            borderRadius: 8,
            padding: 14,
            minWidth: 0,
          }}
        >
          <p
            style={{
              color: "#9CA3AF",
              fontSize: 11,
              marginBottom: 7,
            }}
          >
            {formatLabel(key)}
          </p>

          <p
            style={{
              color: "#FFFFFF",
              fontSize: 13,
              fontWeight: 600,
              overflowWrap: "anywhere",
            }}
          >
            {displayValue(value)}
          </p>
        </div>
      ))}
    </div>
  );
}

async function loadSection(path) {
  try {
    const response = await serverGet(path);

    return {
      data: response?.data ?? null,
      error: null,
    };
  } catch (error) {
    if (error.status === 401) {
      redirect("/login");
    }

    return {
      data: null,
      error:
        error.status === 403
          ? "Kamu tidak memiliki akses ke informasi ini."
          : error.message || "Gagal mengambil data.",
    };
  }
}

export default async function ClientDetailPage({ params }) {
  const { id } = await params;

  if (!id) {
    notFound();
  }

  const encodedId = encodeURIComponent(id);

  const [
    userResult,
    healthResult,
    statsResult,
    plansResult,
    preferencesResult,
  ] = await Promise.all([
    loadSection(`/users/${encodedId}`),
    loadSection(`/health-profile?userId=${encodedId}`),
    loadSection(`/clients/${encodedId}/stats`),
    loadSection(`/weekly-plans?clientId=${encodedId}`),
    loadSection(`/client-preferences?userId=${encodedId}`),
  ]);

  if (
    userResult.error?.includes("tidak ditemukan") ||
    (!userResult.data?.user && !userResult.error)
  ) {
    notFound();
  }

  const client = userResult.data?.user ?? null;
  const healthProfile = healthResult.data?.healthProfile ?? null;
  const stats = statsResult.data?.stats ?? null;
  const weeklyPlans = plansResult.data?.weeklyPlans ?? [];
  const preferences = preferencesResult.data?.preferences ?? null;
  const workoutDays = preferences?.workoutDays ?? preferences?.workout_days ?? [];
  const dayLabels = {
    MONDAY: "Senin",
    TUESDAY: "Selasa",
    WEDNESDAY: "Rabu",
    THURSDAY: "Kamis",
    FRIDAY: "Jumat",
    SATURDAY: "Sabtu",
    SUNDAY: "Minggu",
  };

  return (
    <>
      {/* Page Header */}
      <section className="page-heading">
        <div>
          <p className="eyebrow">CLIENT MANAGEMENT</p>

          <h1>
            {client?.fullName ||
              client?.full_name ||
              "Client Detail"}
          </h1>

          <p>
            Informasi profil dan perkembangan klien.
          </p>
        </div>

        <Link
          href="/clients"
          className="button button-secondary"
          style={{
            textDecoration: "none",
          }}
        >
          ← Back to Clients
        </Link>
      </section>

      {/* Client Information */}
      <div
        style={{
          display: "grid",
          gap: 20,
          marginBottom: 20,
        }}
      >
        <InfoCard title="Client Information">
          {userResult.error ? (
            <p style={{ color: "#F87171", fontSize: 13 }}>
              {userResult.error}
            </p>
          ) : (
            <DataGrid
              data={client}
              exclude={[
                "password",
                "passwordHash",
                "password_hash",
              ]}
            />
          )}
        </InfoCard>

        {/* Health Profile */}
        <InfoCard title="Health Profile">
          {healthResult.error ? (
            <p style={{ color: "#F87171", fontSize: 13 }}>
              {healthResult.error}
            </p>
          ) : healthProfile ? (
            <DataGrid data={healthProfile} exclude={["id", "userId", "user_id"]} />
          ) : (
            <p style={{ color: "#9CA3AF", fontSize: 13 }}>
              Health profile belum tersedia untuk klien ini.
            </p>
          )}
        </InfoCard>

        {/* Weekly Workout Schedule */}
        <InfoCard title="Jadwal Latihan">
          {workoutDays.length === 0 ? (
            <p style={{ color: "#9CA3AF", fontSize: 13 }}>
              Klien belum memilih hari latihan.
            </p>
          ) : (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              {Object.entries(dayLabels).map(([day, label]) => {
                const isWorkout = workoutDays.includes(day);
                return (
                  <span
                    key={day}
                    style={{
                      padding: "6px 10px",
                      borderRadius: 20,
                      fontSize: 12,
                      fontWeight: 600,
                      background: isWorkout
                        ? "rgba(18,230,223,0.12)"
                        : "rgba(255,255,255,0.04)",
                      color: isWorkout ? "#12e6df" : "#9CA3AF",
                      border: `1px solid ${
                        isWorkout
                          ? "rgba(18,230,223,0.35)"
                          : "rgba(255,255,255,0.08)"
                      }`,
                    }}
                  >
                    {label}
                    {isWorkout ? " · Latihan" : " · Rest"}
                  </span>
                );
              })}
            </div>
          )}
          {preferences?.scheduleNextEditAt && (
            <p style={{ marginTop: 10, color: "#9CA3AF", fontSize: 12 }}>
              {preferences.scheduleEditAllowed
                ? "Jadwal bisa diubah klien sekarang."
                : `Klien bisa mengubah jadwal lagi pada ${preferences.scheduleNextEditAt}.`}
            </p>
          )}
        </InfoCard>

        {/* Client Statistics */}
        <InfoCard title="Client Statistics">
          {statsResult.error ? (
            <p style={{ color: "#F87171", fontSize: 13 }}>
              {statsResult.error}
            </p>
          ) : stats ? (
            <DataGrid data={stats} exclude={["clientId", "client_id"]} />
          ) : (
            <p style={{ color: "#9CA3AF", fontSize: 13 }}>
              Statistik perkembangan belum tersedia.
            </p>
          )}
        </InfoCard>

        {/* Weekly Plans */}
        <InfoCard title="Weekly Plans">
          {plansResult.error ? (
            <p style={{ color: "#F87171", fontSize: 13 }}>
              {plansResult.error}
            </p>
          ) : weeklyPlans.length === 0 ? (
            <p style={{ color: "#9CA3AF", fontSize: 13 }}>
              Belum ada weekly plan untuk klien ini.
            </p>
          ) : (
            <div style={{ display: "grid", gap: 12 }}>
              {weeklyPlans.map((plan) => {
                const status = (
                  plan.status || "UNKNOWN"
                ).toUpperCase();

                const isApproved =
                  status === "APPROVED";

                const isOverridden =
                  status === "OVERRIDDEN";

                return (
                  <div
                    key={plan.id}
                    style={{
                      padding: 16,
                      background: "#17191A",
                      borderRadius: 9,
                      border: "1px solid #303334",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 10,
                      }}
                    >
                      <h3
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                        }}
                      >
                        Week {plan.weekNumber ?? plan.week_number ?? "-"}
                      </h3>

                      <span
                        style={{
                          padding: "5px 10px",
                          borderRadius: 20,
                          fontSize: 10,
                          fontWeight: 700,
                          color: isApproved
                            ? "#34D399"
                            : isOverridden
                              ? "#12E6DF"
                              : "#FBBF24",
                          background: isApproved
                            ? "rgba(52,211,153,0.12)"
                            : isOverridden
                              ? "rgba(18,230,223,0.12)"
                              : "rgba(251,191,36,0.12)",
                        }}
                      >
                        {status}
                      </span>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 24,
                        marginTop: 14,
                      }}
                    >
                      <div>
                        <p
                          style={{
                            color: "#9CA3AF",
                            fontSize: 11,
                          }}
                        >
                          Start Date
                        </p>

                        <p style={{ fontSize: 12 }}>
                          {formatDate(
                            plan.startDate ?? plan.start_date
                          )}
                        </p>
                      </div>

                      <div>
                        <p
                          style={{
                            color: "#9CA3AF",
                            fontSize: 11,
                          }}
                        >
                          End Date
                        </p>

                        <p style={{ fontSize: 12 }}>
                          {formatDate(
                            plan.endDate ?? plan.end_date
                          )}
                        </p>
                      </div>
                    </div>

                    {(
                      plan.evalMessage ??
                      plan.eval_message
                    ) && (
                      <p
                        style={{
                          marginTop: 14,
                          fontSize: 12,
                          color: "#D1D5DB",
                        }}
                      >
                        {plan.evalMessage ?? plan.eval_message}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </InfoCard>
      </div>
    </>
  );
}