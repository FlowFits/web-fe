import { redirect } from "next/navigation";

import { serverGet } from "../../../lib/server-api";
import {
  ApprovePlanForm,
  OverridePlanForm,
} from "./plan-reviewer-forms";

function formatDate(value) {
  if (!value) return "-";

  return String(value).slice(0, 10);
}

function getClientId(plan) {
  return plan.clientId ?? plan.client_id ?? "-";
}

function getWeekNumber(plan) {
  return plan.weekNumber ?? plan.week_number ?? "-";
}

function getWorkoutPlans(plan) {
  return plan.workoutPlans ?? plan.workout_plans ?? [];
}

function getMealPlans(plan) {
  return plan.mealPlans ?? plan.meal_plans ?? [];
}

export default async function AiPlanReviewerPage() {
  let plans = [];
  let error = "";

  try {
    const response = await serverGet("/weekly-plans");

    plans = response?.data?.weeklyPlans ?? [];
  } catch (err) {
    if (err.status === 401) {
      redirect("/login");
    }

    if (err.status === 403) {
      error = "Hanya trainer yang dapat mengakses AI Plan Reviewer.";
    } else {
      error = err.message || "Gagal mengambil data weekly plan.";
    }
  }

  const draftPlans = plans.filter(
    (plan) => String(plan.status).toUpperCase() === "DRAFT"
  );

  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">AI REVIEWER</p>

          <h1>AI Plan Reviewer</h1>

          <p>
            Review, evaluasi, dan setujui rencana latihan yang
            dihasilkan AI untuk setiap klien.
          </p>
        </div>
      </section>

      <section
        className="panel"
        style={{ padding: 20 }}
        aria-live="polite"
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 20,
          }}
        >
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>
              Pending Review
            </h2>

            <p style={{ color: "#9CA3AF", fontSize: 13 }}>
              Weekly plan yang masih menunggu persetujuan trainer.
            </p>
          </div>

          <span
            style={{
              padding: "6px 12px",
              borderRadius: 20,
              background: "rgba(251,191,36,0.12)",
              color: "#FBBF24",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {draftPlans.length} DRAFT
          </span>
        </div>

        {error && (
          <div className="state-card">
            <h2>Gagal memuat data</h2>
            <p>{error}</p>
          </div>
        )}

        {!error && draftPlans.length === 0 && (
          <div className="state-card">
            <h2>Belum ada rencana untuk direview</h2>
            <p>
              Rencana AI dengan status DRAFT akan muncul di sini
              dan menunggu persetujuanmu.
            </p>
          </div>
        )}

        {!error && draftPlans.length > 0 && (
          <div style={{ display: "grid", gap: 20 }}>
            {draftPlans.map((plan) => {
              const workoutPlans = getWorkoutPlans(plan);
              const mealPlans = getMealPlans(plan);

              return (
                <article
                  key={plan.id}
                  className="panel"
                  style={{
                    padding: 20,
                    border: "1px solid #303334",
                    borderRadius: 12,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      flexWrap: "wrap",
                      gap: 12,
                    }}
                  >
                    <div>
                      <p className="eyebrow">WEEKLY PLAN</p>

                      <h3 style={{ fontSize: 17, fontWeight: 700 }}>
                        Week {getWeekNumber(plan)}
                      </h3>

                      <p
                        style={{
                          color: "#9CA3AF",
                          fontSize: 12,
                          marginTop: 4,
                        }}
                      >
                        Client ID: {getClientId(plan)}
                      </p>
                    </div>

                    <span
                      style={{
                        background: "rgba(251,191,36,0.12)",
                        color: "#FBBF24",
                        borderRadius: 20,
                        padding: "5px 12px",
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      DRAFT
                    </span>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 24,
                      marginTop: 18,
                      padding: 14,
                      background: "#17191A",
                      borderRadius: 8,
                    }}
                  >
                    <div>
                      <p style={{ color: "#9CA3AF", fontSize: 11 }}>
                        Start Date
                      </p>
                      <p style={{ fontSize: 13 }}>
                        {formatDate(plan.startDate ?? plan.start_date)}
                      </p>
                    </div>

                    <div>
                      <p style={{ color: "#9CA3AF", fontSize: 11 }}>
                        End Date
                      </p>
                      <p style={{ fontSize: 13 }}>
                        {formatDate(plan.endDate ?? plan.end_date)}
                      </p>
                    </div>

                    <div>
                      <p style={{ color: "#9CA3AF", fontSize: 11 }}>
                        Workout Plans
                      </p>
                      <p style={{ fontSize: 13 }}>
                        {workoutPlans.length}
                      </p>
                    </div>

                    <div>
                      <p style={{ color: "#9CA3AF", fontSize: 11 }}>
                        Meal Plans
                      </p>
                      <p style={{ fontSize: 13 }}>
                        {mealPlans.length}
                      </p>
                    </div>
                  </div>

                  {plan.evalMessage && (
                    <div style={{ marginTop: 16 }}>
                      <p
                        style={{
                          color: "#9CA3AF",
                          fontSize: 11,
                          marginBottom: 5,
                        }}
                      >
                        AI Evaluation
                      </p>

                      <p style={{ fontSize: 13 }}>
                        {plan.evalMessage}
                      </p>
                    </div>
                  )}

                  <details style={{ marginTop: 16 }}>
                    <summary
                      style={{
                        cursor: "pointer",
                        color: "#12E6DF",
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    >
                      View AI Response
                    </summary>

                    <pre
                      style={{
                        marginTop: 12,
                        padding: 14,
                        borderRadius: 8,
                        background: "#17191A",
                        color: "#D1D5DB",
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                        fontSize: 11,
                        maxHeight: 400,
                        overflow: "auto",
                      }}
                    >
                      {JSON.stringify(
                        plan.aiRawResponse ??
                          plan.ai_raw_response ??
                          {},
                        null,
                        2
                      )}
                    </pre>
                  </details>

                  <OverridePlanForm plan={plan} />

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      marginTop: 20,
                    }}
                  >
                    <ApprovePlanForm planId={plan.id} />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}