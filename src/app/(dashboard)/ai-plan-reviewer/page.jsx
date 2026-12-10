import Link from "next/link";
import { redirect } from "next/navigation";
import { ClipboardCheck } from "lucide-react";

import { EmptyState } from "../../../components/empty-state";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui";
import { serverGet } from "../../../lib/server-api";
import {
  ApprovePlanForm,
  GeneratePlanForm,
  GenerateReportForm,
  LockPlanForm,
  OverridePlanForm,
  PublishPlanForm,
  ReportSummary,
  ReviewCountdown,
  VersionHistory,
} from "./plan-reviewer-forms";

export const metadata = {
  title: "Tinjau program AI | FlowFits",
};

const dayShort = {
  MONDAY: "Sen",
  TUESDAY: "Sel",
  WEDNESDAY: "Rab",
  THURSDAY: "Kam",
  FRIDAY: "Jum",
  SATURDAY: "Sab",
  SUNDAY: "Min",
};

function formatDate(value) {
  if (!value) return "-";
  return String(value).slice(0, 10);
}

function reviewStateLabel(plan) {
  const raw =
    plan.review_state || (plan.published_at ? "PUBLISHED" : plan.status || "DRAFT");
  const key = String(raw).toUpperCase();
  const labels = {
    DRAFT: "Draf",
    APPROVED: "Disetujui",
    ACTIVE: "Aktif",
    SCHEDULED: "Terjadwal",
    PUBLISHED: "Terbit",
    LOCKED: "Terkunci",
  };
  return labels[key] || String(raw).replaceAll("_", " ").toLowerCase();
}

function reviewBadgeVariant(plan) {
  if (plan.review_state === "LOCKED") return "neutral";
  if (plan.published_at) return "success";
  if (plan.review_state === "SCHEDULED") return "info";
  return "warning";
}

export default async function AiPlanReviewerPage() {
  let plans = [];
  let clients = [];
  let error = "";

  try {
    const [plansResponse, clientsResponse] = await Promise.all([
      serverGet("/weekly-plans"),
      serverGet("/trainer/clients"),
    ]);

    plans = (plansResponse?.data?.weeklyPlans ?? []).slice(0, 8);
    clients = clientsResponse?.data?.clients ?? [];

    plans = await Promise.all(
      plans.map(async (plan) => {
        const [versionsResult, reportsResult] = await Promise.allSettled([
          serverGet(`/weekly-plans/${encodeURIComponent(plan.id)}/versions`),
          serverGet(`/weekly-plans/${encodeURIComponent(plan.id)}/reports`),
        ]);

        return {
          ...plan,
          versions:
            versionsResult.status === "fulfilled"
              ? versionsResult.value?.data?.versions ?? []
              : [],
          reports:
            reportsResult.status === "fulfilled"
              ? reportsResult.value?.data?.reports ?? []
              : [],
        };
      })
    );
  } catch (err) {
    if (err.status === 401) {
      redirect("/login");
    }

    error = err.message || "Gagal memuat daftar plan.";
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-[#12E6DF]">
          Tinjauan program
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Tinjau program AI
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Buat program mingguan dengan AI, pantau jadwal terbit Senin 06.00,
          dan edit program sampai Senin 23.59 tanpa menghapus riwayat klien.
        </p>
      </div>

      {/* Generate New Plan Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#12E6DF]/12 text-[#12E6DF]">
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>Buat program baru</CardTitle>
              <CardDescription>
                Minggu 1 langsung terbit setelah validasi. Minggu 2 dan seterusnya
                terbit otomatis Senin 06.00 dan masih bisa diedit sampai 23.59.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <GeneratePlanForm clients={clients} />
        </CardContent>
      </Card>

      {error && (
        <Card>
          <CardContent className="p-6">
            <div role="alert" className="rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-200">
              {error}
            </div>
          </CardContent>
        </Card>
      )}

      {!error && plans.length === 0 && (
        <Card>
          <CardContent className="p-8">
            <EmptyState
              
              title="Belum ada program"
              description="Buat program AI pertama untuk klien, atau tunggu penjadwal membuatkannya."
            />
          </CardContent>
        </Card>
      )}

      {!error && plans.length > 0 && (
        <div className="space-y-5">
          {plans.map((plan) => {
            const isPublished = Boolean(plan.published_at);
            const isLocked =
              Boolean(plan.isEditLocked) ||
              plan.review_state === "LOCKED" ||
              Boolean(
                plan.edit_locked_at &&
                  new Date(String(plan.edit_locked_at).replace(" ", "T")) <=
                    new Date()
              );
            const latestReport = (plan.reports || [])[0] || null;

            return (
              <Card key={plan.id}>
                <CardContent className="p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold text-[#12E6DF]">
                        Minggu {plan.week_number}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2.5">
                        <h2 className="text-lg font-bold text-white">
                          {plan.client_name || "Klien"}
                        </h2>
                        {plan.client_id && (
                          <Link
                            href={`/clients/${plan.client_id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#12E6DF] hover:underline"
                          >
                            <span>Detail klien</span>
                          </Link>
                        )}
                      </div>
                      <p className="mt-1 font-mono text-xs text-zinc-400">
                        {formatDate(plan.start_date)} &rarr;{" "}
                        {formatDate(plan.end_date)}
                      </p>

                      <ReviewCountdown
                        publishAt={plan.publish_at}
                        editLockedAt={plan.edit_locked_at}
                        publishedAt={plan.published_at}
                        locked={isLocked}
                      />

                      {Array.isArray(plan.workoutDays) &&
                        plan.workoutDays.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {[
                              "MONDAY",
                              "TUESDAY",
                              "WEDNESDAY",
                              "THURSDAY",
                              "FRIDAY",
                              "SATURDAY",
                              "SUNDAY",
                            ].map((day) => {
                              const isWorkout = plan.workoutDays.includes(day);
                              return (
                                <span
                                  key={day}
                                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                    isWorkout
                                      ? "border-[#12E6DF]/30 bg-[#12E6DF]/10 text-[#12E6DF]"
                                      : "border-white/[0.06] bg-white/[0.03] text-zinc-400"
                                  }`}
                                >
                                  {dayShort[day] || day}
                                  {isWorkout ? " · Latihan" : " · Istirahat"}
                                </span>
                              );
                            })}
                          </div>
                        )}
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <Badge variant={reviewBadgeVariant(plan)}>
                        {reviewStateLabel(plan)}
                      </Badge>
                      {isPublished && (
                        <span className="font-mono text-xs text-zinc-400">
                          Versi terbit: v{plan.published_version ?? 0}
                        </span>
                      )}
                    </div>
                  </div>

                  {isPublished && !isLocked && (
                    <p className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3.5 text-xs leading-5 text-amber-200">
                      Program sudah terlihat klien. Edit hanya boleh pada hari yang
                      belum berjalan dan belum punya log pengguna. Setiap edit
                      menyimpan versi baru.
                    </p>
                  )}

                  <div className="mt-5 grid gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border border-white/[0.08] bg-[#131617] p-4">
                      <h3 className="text-sm font-bold text-white">
                        Setujui dan terbitkan
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-zinc-400">
                        Setujui menandai program siap. Kalau jadwal terbit masih di
                        masa depan, program tetap menunggu Senin 06.00.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {!isLocked && (
                          <ApprovePlanForm
                            planId={plan.id}
                            label={
                              isPublished ? "Tandai disetujui" : "Setujui program"
                            }
                          />
                        )}
                        {!isPublished && !isLocked && (
                          <PublishPlanForm planId={plan.id} />
                        )}
                        {isPublished && !isLocked && (
                          <LockPlanForm planId={plan.id} />
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/[0.08] bg-[#131617] p-4">
                      <h3 className="text-sm font-bold text-white">Ubah program</h3>
                      <p className="mt-1 text-xs leading-5 text-zinc-400">
                        Ubah evaluasi atau respons AI. Perubahan setelah terbit
                        tetap menyimpan versi lama.
                      </p>
                      <div className="mt-3">
                        <OverridePlanForm plan={plan} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border border-white/[0.08] bg-[#131617] p-4">
                      <h3 className="text-sm font-bold text-white">
                        Laporan mingguan
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-zinc-400">
                        Skor 60% latihan + 40% makan. Langkah ditampilkan sebagai
                        total aktual/target dan tidak masuk skor.
                      </p>
                      <div className="mt-3">
                        <ReportSummary report={latestReport} />
                      </div>
                      <div className="mt-3">
                        {isPublished ? (
                          <GenerateReportForm weeklyPlanId={plan.id} />
                        ) : (
                          <p className="text-xs text-zinc-400">
                            Laporan bisa dibuat setelah plan dipublish ke klien.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/[0.08] bg-[#131617] p-4">
                      <h3 className="text-sm font-bold text-white">
                        Riwayat versi
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-zinc-400">
                        Cuplikan dibuat saat terbit dan setiap kali trainer mengedit
                        program yang sudah terbit.
                      </p>
                      <div className="mt-3">
                        <VersionHistory versions={plan.versions} />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
