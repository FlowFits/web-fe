import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  CalendarDays,
  Footprints,
  HeartPulse,
  Sparkles,
  Target,
  UserRound,
  Weight,
} from "lucide-react";

import { serverGet } from "../../../../lib/server-api";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  StatCard,
} from "../../../../components/ui";
import { EmptyState } from "../../../../components/empty-state";
import { ProgressAreaChart } from "../../client-progress/progress-charts";

function formatDate(value) {
  if (!value) return "-";
  const raw = String(value).slice(0, 10);
  const date = new Date(`${raw}T00:00:00`);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatNum(value, decimals = 0) {
  if (value === null || value === undefined || value === "") return "-";
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value);
  return num.toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function formatList(val) {
  if (!val) return "Tidak ada";
  if (Array.isArray(val)) return val.length ? val.join(", ") : "Tidak ada";
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.length ? parsed.join(", ") : "Tidak ada";
    } catch {
      return val;
    }
  }
  return String(val);
}

function normalizeHistory(history, valueKeys) {
  if (!Array.isArray(history)) return [];
  return history
    .map((item) => {
      const key = valueKeys.find((k) => item[k] !== undefined && item[k] !== null);
      return {
        date: item.log_date ?? item.logDate,
        value: Number(key ? item[key] : NaN),
      };
    })
    .filter((item) => item.date && Number.isFinite(item.value));
}

async function loadSection(path) {
  try {
    const response = await serverGet(path);
    return { data: response?.data ?? null, error: null };
  } catch (error) {
    if (error.status === 401) {
      redirect("/login");
    }
    return {
      data: null,
      error:
        error.status === 403
          ? "Anda tidak memiliki akses ke informasi ini."
          : error.message || "Gagal mengambil data.",
    };
  }
}

export default async function ClientDetailPage({ params }) {
  const { id } = await params;
  if (!id) notFound();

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
    loadSection(`/clients/${encodedId}/stats?days=30`),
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
  const hp = healthResult.data?.healthProfile ?? null;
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

  const fullName = client?.fullName || client?.full_name || "Detail Klien";
  const weightHistory = normalizeHistory(stats?.weightHistory, [
    "logged_weight",
    "loggedWeight",
  ]);
  const stepHistory = normalizeHistory(stats?.stepHistory, [
    "step_count",
    "stepCount",
  ]);

  const heightCm = hp?.height_cm ?? hp?.heightCm;
  const weightKg = hp?.weight_kg ?? hp?.weightKg;
  const targetWeightKg = hp?.target_weight_kg ?? hp?.targetWeightKg;
  const bmi =
    heightCm && weightKg
      ? (Number(weightKg) / Math.pow(Number(heightCm) / 100, 2)).toFixed(1)
      : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/clients"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition hover:text-[#12E6DF]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Daftar Klien</span>
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {fullName}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-zinc-400">
            <span>{client?.email || "-"}</span>
            <span>·</span>
            <Badge variant="primary">{client?.role || "CLIENT"}</Badge>
            <span>·</span>
            <span>Bergabung {formatDate(client?.created_at ?? client?.createdAt)}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/client-progress?clientId=${encodedId}`}
            className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-[#181B1D] px-4 py-2.5 text-xs font-semibold text-white transition hover:border-[#12E6DF]/40 hover:text-[#12E6DF]"
          >
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Lihat Progres Lengkap</span>
          </Link>
          <Link
            href="/ai-plan-reviewer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#12E6DF] px-4 py-2.5 text-xs font-semibold text-[#0A1011] transition hover:bg-[#52EFEA]"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kelola Plan AI</span>
          </Link>
        </div>
      </div>

      {/* 30-Day Stats KPI */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Hari Tercatat (30h)"
          value={formatNum(stats?.daysTracked ?? 0)}
          subtext="Total log harian masuk"
          icon={CalendarDays}
          tone="primary"
          accent="primary"
        />
        <StatCard
          label="Rata-rata Langkah"
          value={formatNum(stats?.avgSteps ?? 0)}
          subtext="Langkah per hari tercatat"
          icon={Footprints}
          tone="info"
        />
        <StatCard
          label="Berat Saat Ini"
          value={weightKg ? `${formatNum(weightKg, 1)} kg` : "-"}
          subtext={targetWeightKg ? `Target ${formatNum(targetWeightKg, 1)} kg` : "Belum ada target"}
          icon={Weight}
          tone="success"
        />
        <StatCard
          label="Indeks BMI"
          value={bmi ?? "-"}
          subtext={heightCm ? `Tinggi ${formatNum(heightCm)} cm` : "Data tinggi belum diisi"}
          icon={HeartPulse}
          tone="warning"
        />
      </div>

      {/* Health Profile Structured Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#12E6DF]/12 text-[#12E6DF]">
              <UserRound className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Profil Kesehatan &amp; Target</CardTitle>
              <CardDescription>
                Data personalisasi yang digunakan untuk menyusun program latihan dan nutrisi.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {healthResult.error ? (
            <p className="text-sm text-red-300">{healthResult.error}</p>
          ) : !hp ? (
            <EmptyState
              icon={Target}
              title="Profil Kesehatan Belum Dilengkapi"
              description="Klien belum mengisi data personalisasi kesehatan di aplikasi mobile."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Tujuan Utama", value: hp.fitness_goal ?? hp.fitnessGoal ?? "-" },
                { label: "Tingkat Aktivitas", value: hp.activity_level ?? hp.activityLevel ?? "-" },
                { label: "Jenis Kelamin", value: hp.gender ?? "-" },
                { label: "Usia", value: hp.age ? `${hp.age} tahun` : "-" },
                { label: "Tinggi Badan", value: heightCm ? `${formatNum(heightCm)} cm` : "-" },
                { label: "Berat Awal", value: weightKg ? `${formatNum(weightKg, 1)} kg` : "-" },
                { label: "Target Kalori", value: hp.daily_calorie_target ?? hp.dailyCalorieTarget ? `${formatNum(hp.daily_calorie_target ?? hp.dailyCalorieTarget)} kcal` : "-" },
                { label: "Riwayat Cedera", value: formatList(hp.injuries) },
                { label: "Alergi Makanan", value: formatList(hp.allergies) },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/[0.07] bg-[#131617] p-3.5"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    {item.label}
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-white">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Weekly Workout Schedule */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#12E6DF]/12 text-[#12E6DF]">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Jadwal Latihan</CardTitle>
              <CardDescription>
                Hari latihan dan istirahat mingguan yang dipilih klien.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {workoutDays.length === 0 ? (
            <p className="text-sm text-zinc-400">
              Klien belum memilih hari latihan.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {Object.entries(dayLabels).map(([day, label]) => {
                const isWorkout = workoutDays.includes(day);
                return (
                  <span
                    key={day}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                      isWorkout
                        ? "border-[#12E6DF]/35 bg-[#12E6DF]/12 text-[#12E6DF]"
                        : "border-white/[0.08] bg-white/[0.04] text-zinc-400"
                    }`}
                  >
                    {label}
                    {isWorkout ? " · Latihan" : " · Rest"}
                  </span>
                );
              })}
            </div>
          )}
          {preferences?.scheduleNextEditAt && (
            <p className="mt-3 text-xs text-zinc-400">
              {preferences.scheduleEditAllowed
                ? "Jadwal bisa diubah klien sekarang."
                : `Klien bisa mengubah jadwal lagi pada ${preferences.scheduleNextEditAt}.`}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Progress Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ProgressAreaChart
          title="Tren Berat Badan"
          description="Perubahan berat badan 30 hari terakhir."
          data={weightHistory}
          color="#12E6DF"
          unit="kg"
          decimals={1}
          gradientId="clientWeightGrad"
        />
        <ProgressAreaChart
          title="Aktivitas Langkah"
          description="Langkah harian klien 30 hari terakhir."
          data={stepHistory}
          color="#568FEB"
          unit="langkah"
          decimals={0}
          gradientId="clientStepGrad"
        />
      </div>

      {/* Weekly Plans */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Riwayat Program Mingguan</CardTitle>
            <CardDescription>
              Daftar program mingguan yang dibuat untuk klien ini.
            </CardDescription>
          </div>
          <Badge variant="neutral">{weeklyPlans.length} program</Badge>
        </CardHeader>
        <CardContent>
          {plansResult.error ? (
            <p className="text-sm text-red-300">{plansResult.error}</p>
          ) : weeklyPlans.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="Belum Ada Program Mingguan"
              description="Buat program AI mingguan melalui menu Review Plan AI."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {weeklyPlans.map((plan) => {
                const status = String(plan.status || "DRAFT").toUpperCase();
                const badgeVariant =
                  status === "APPROVED" || status === "ACTIVE"
                    ? "success"
                    : status === "DRAFT"
                    ? "warning"
                    : "neutral";
                return (
                  <div
                    key={plan.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#131617] p-4"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-white">
                        Minggu {plan.week_number ?? plan.weekNumber ?? "-"}
                      </p>
                      <p className="mt-1 font-mono text-xs text-zinc-400">
                        {formatDate(plan.start_date ?? plan.startDate)} →{" "}
                        {formatDate(plan.end_date ?? plan.endDate)}
                      </p>
                      {(plan.eval_message ?? plan.evalMessage) && (
                        <p className="mt-2 line-clamp-2 text-xs text-zinc-400">
                          {plan.eval_message ?? plan.evalMessage}
                        </p>
                      )}
                    </div>
                    <Badge variant={badgeVariant}>{status}</Badge>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
