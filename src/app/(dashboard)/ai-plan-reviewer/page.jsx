import Link from "next/link";
import { redirect } from "next/navigation";

import EmptyState from "../../../components/empty-state";
import { serverGet } from "../../../lib/server-api";
import {
  ApprovePlanForm,
  OverridePlanForm,
} from "./plan-reviewer-forms";

export const metadata = {
  title: "AI Plan Reviewer | FlowFits",
};

function formatDate(value) {
  if (!value) return "-";
  return String(value).slice(0, 10);
}

export default async function AiPlanReviewerPage() {
  let plans = [];
  let error = "";

  try {
    const response = await serverGet("/weekly-plans");
    const allPlans = response?.data?.weeklyPlans ?? [];

    plans = allPlans.filter(
      (plan) => String(plan.status).toUpperCase() === "DRAFT"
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
            Tinjau, setujui, atau override rencana mingguan yang masih
            berstatus DRAFT sebelum dikirim ke klien.
          </p>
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
            title="Belum Ada Draf Plan"
            description="Plan mingguan berstatus DRAFT akan muncul di sini untuk direview."
          />
        </section>
      )}

      {!error && plans.length > 0 && (
        <div className="space-y-4">
          {plans.map((plan) => (
            <article
              key={plan.id}
              className="panel"
              style={{ padding: 20 }}
            >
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
                </div>

                <span className="rounded-full bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
                  DRAFT
                </span>
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                  <h3 className="text-sm font-semibold">Approve</h3>
                  <p className="mt-1 text-xs leading-5 text-gray-400">
                    Setujui plan apa adanya. Status berubah menjadi APPROVED.
                  </p>
                  <div className="mt-3">
                    <ApprovePlanForm planId={plan.id} />
                  </div>
                </div>

                <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                  <h3 className="text-sm font-semibold">Manual Override</h3>
                  <p className="mt-1 text-xs leading-5 text-gray-400">
                    Ubah evaluasi atau AI response sebelum menyimpan plan.
                  </p>
                  <div className="mt-3">
                    <OverridePlanForm plan={plan} />
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
