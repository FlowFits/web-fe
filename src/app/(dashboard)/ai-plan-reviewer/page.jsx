import Link from "next/link";
import { redirect } from "next/navigation";

import EmptyState from "../../../components/empty-state";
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
  title: "AI Plan Reviewer | FlowFits",
};

function formatDate(value) {
  if (!value) return "-";
  return String(value).slice(0, 10);
}

function reviewStateLabel(plan) {
  if (plan.review_state) return String(plan.review_state).replaceAll("_", " ");
  if (plan.published_at) return "PUBLISHED";
  return String(plan.status || "DRAFT").toUpperCase();
}

function badgeClass(plan) {
  if (plan.review_state === "LOCKED") {
    return "bg-gray-400/10 text-gray-300";
  }
  if (plan.published_at) {
    return "bg-emerald-400/10 text-emerald-300";
  }
  if (plan.review_state === "SCHEDULED") {
    return "bg-sky-400/10 text-sky-300";
  }
  return "bg-amber-400/10 text-amber-300";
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
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">AI REVIEWER</p>
          <h1>AI Plan Reviewer</h1>
          <p>
            Generate plan mingguan dengan AI, pantau jadwal publish Senin 06:00,
            dan edit plan sampai Senin 23:59 tanpa menghapus riwayat klien.
          </p>
        </div>
      </section>

      <section className="panel mb-6" style={{ padding: 20 }}>
        <h2 className="text-lg font-bold">Generate Plan Baru</h2>
        <p className="mt-1 text-sm text-gray-400">
          Week 1 langsung dipublish setelah validasi. Week 2 dan seterusnya
          otomatis publish Senin 06:00 lalu masih bisa diedit sampai 23:59.
        </p>
        <div className="mt-4">
          <GeneratePlanForm clients={clients} />
        </div>
      </section>

      {error && (
        <section className="panel" aria-live="polite">
          <div className="state-card">
            <h2>Gagal memuat</h2>
            <p>{error}</p>
          </div>
        </section>
      )}

      {!error && plans.length === 0 && (
        <section className="panel" aria-live="polite">
          <EmptyState
            title="Belum Ada Plan"
            description="Generate plan AI pertama untuk klien, atau tunggu scheduler membuatkannya."
          />
        </section>
      )}

      {!error && plans.length > 0 && (
        <div className="space-y-4">
          {plans.map((plan) => {
            const isPublished = Boolean(plan.published_at);
            const isLocked =
              Boolean(plan.isEditLocked) ||
              plan.review_state === "LOCKED" ||
              Boolean(plan.edit_locked_at && new Date(String(plan.edit_locked_at).replace(" ", "T")) <= new Date());
            const latestReport = (plan.reports || [])[0] || null;

            return (
              <article key={plan.id} className="panel" style={{ padding: 20 }}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="eyebrow">WEEK {plan.week_number}</p>
                    <h2 className="mt-1 text-lg font-bold">
                      {plan.client_name || "Klien"}
                    </h2>
                    <p className="mt-1 text-sm text-gray-400">
                      {formatDate(plan.start_date)} &rarr;{" "}
                      {formatDate(plan.end_date)}
                    </p>
                    {plan.client_id && (
                      <Link
                        href={`/clients/${plan.client_id}`}
                        className="mt-2 inline-block text-xs text-[#12e6df] hover:underline"
                      >
                        Lihat detail klien
                      </Link>
                    )}
                    <ReviewCountdown
                      publishAt={plan.publish_at}
                      editLockedAt={plan.edit_locked_at}
                      publishedAt={plan.published_at}
                      locked={isLocked}
                    />
                    {Array.isArray(plan.workoutDays) && plan.workoutDays.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"].map((day) => {
                          const isWorkout = plan.workoutDays.includes(day);
                          return (
                            <span
                              key={day}
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                isWorkout
                                  ? "bg-[#12e6df]/10 text-[#12e6df]"
                                  : "bg-white/5 text-gray-500"
                              }`}
                            >
                              {day.slice(0, 3)}
                              {isWorkout ? " · Latihan" : " · Rest"}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeClass(plan)}`}
                    >
                      {reviewStateLabel(plan)}
                    </span>
                    {isPublished && (
                      <span className="text-xs text-gray-400">
                        Versi publish: {plan.published_version ?? 0}
                      </span>
                    )}
                  </div>
                </div>

                {isPublished && !isLocked && (
                  <p className="mt-4 rounded-lg border border-amber-400/20 bg-amber-400/5 p-3 text-xs leading-5 text-amber-200">
                    Plan sudah terlihat klien. Edit hanya boleh pada hari yang
                    belum berjalan dan belum punya log user. Setiap edit
                    menyimpan versi baru.
                  </p>
                )}

                <div className="mt-5 grid gap-4 lg:grid-cols-2">
                  <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                    <h3 className="text-sm font-semibold">Approve & Publish</h3>
                    <p className="mt-1 text-xs leading-5 text-gray-400">
                      Approve menandai plan siap. Kalau jadwal publish masih di
                      masa depan, plan tetap menunggu Senin 06:00.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {!isLocked && (
                        <ApprovePlanForm
                          planId={plan.id}
                          label={isPublished ? "Tandai Approved" : "Approve Plan"}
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

                  <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                    <h3 className="text-sm font-semibold">Override</h3>
                    <p className="mt-1 text-xs leading-5 text-gray-400">
                      Ubah evaluasi atau AI response. Perubahan setelah publish
                      tetap menyimpan versi lama.
                    </p>
                    <div className="mt-3">
                      <OverridePlanForm plan={plan} />
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                    <h3 className="text-sm font-semibold">Laporan Mingguan</h3>
                    <p className="mt-1 text-xs leading-5 text-gray-400">
                      Skor 60% workout + 40% meal. Langkah ditampilkan sebagai
                      total aktual/target dan tidak masuk skor.
                    </p>
                    <div className="mt-3">
                      <ReportSummary report={latestReport} />
                    </div>
                    <div className="mt-3">
                      {isPublished ? (
                        <GenerateReportForm weeklyPlanId={plan.id} />
                      ) : (
                        <p className="text-xs text-gray-500">
                          Laporan bisa dibuat setelah plan dipublish ke klien.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                    <h3 className="text-sm font-semibold">Riwayat Versi</h3>
                    <p className="mt-1 text-xs leading-5 text-gray-400">
                      Snapshot dibuat saat publish dan setiap trainer mengedit
                      plan yang sudah publish.
                    </p>
                    <div className="mt-3">
                      <VersionHistory versions={plan.versions} />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
