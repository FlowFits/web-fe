import Link from "next/link";
import { redirect } from "next/navigation";
import EmptyState from "../../../components/empty-state";
import { serverGet } from "../../../lib/server-api";

import {
  AlertTriangle,
  ClipboardList,
  TrendingUp,
  Users,
} from "lucide-react";

const statusLabel = {
  green: "Active",
  yellow: "Review",
  red: "Attention",
};

const statusClass = {
  green: "bg-emerald-400/10 text-emerald-300",
  yellow: "bg-amber-400/10 text-amber-300",
  red: "bg-red-400/10 text-red-300",
};

export default async function DashboardPage() {
  let clients = [];
  let draftPlans = [];
  let error = "";

  try {
    const [clientsResponse, plansResponse] = await Promise.all([
      serverGet("/trainer/clients"),
      serverGet("/weekly-plans"),
    ]);

    clients = clientsResponse?.data?.clients ?? [];

    const plans = plansResponse?.data?.weeklyPlans ?? [];

    draftPlans = plans.filter((plan) => {
      const status = String(plan.status || "").toUpperCase();
      const reviewState = String(
        plan.review_state || plan.reviewState || ""
      ).toUpperCase();
      return (
        status === "DRAFT" ||
        reviewState === "PENDING_REVIEW" ||
        reviewState === "AI_PUBLISHED_PENDING_EDIT"
      );
    });
  } catch (err) {
    if (err.status === 401) {
      redirect("/login");
    }

    error = err.message || "Gagal memuat data dashboard.";
  }

  const totalClients = clients.length;

  const getRate = (client) =>
    Number(client.stats?.completionRate ?? 0);

  const avgRate = totalClients
    ? Math.round(
        clients.reduce((sum, client) => sum + getRate(client), 0) /
          totalClients
      )
    : 0;

  const needsAttention = clients.filter(
    (client) => client.stats?.status !== "green"
  ).length;

  const highest = clients.reduce(
    (best, client) =>
      !best || getRate(client) > getRate(best) ? client : best,
    null
  );

  const lowestReview = clients
    .filter((client) => client.stats?.status !== "green")
    .reduce(
      (worst, client) =>
        !worst || getRate(client) < getRate(worst)
          ? client
          : worst,
      null
    );

  const metrics = [
    {
      label: "Total Clients",
      value: String(totalClients),
      note: "Active clients",
      Icon: Users,
    },
    {
      label: "Compliance Rate",
      value: `${avgRate}%`,
      note: "Overall rate",
      Icon: TrendingUp,
    },
    {
      label: "Needs Attention",
      value: String(needsAttention),
      note: "Require review",
      Icon: AlertTriangle,
    },
    {
      label: "Draft Plans",
      value: String(draftPlans.length),
      note: "Awaiting approval",
      Icon: ClipboardList,
    },
  ];

  if (error) {
    return (
      <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-8 text-center">
        <p className="font-semibold text-red-300">
          Gagal memuat dashboard
        </p>
        <p className="mt-1 text-sm text-gray-400">{error}</p>
      </div>
    );
  }

  return (
    <>
      {/* Page Heading */}
      <div className="mb-6">
        <p className="text-sm font-semibold tracking-widest text-[#12e6df]">
          RINGKASAN
        </p>

        <h1
          className="mt-2 font-bold"
          style={{ fontSize: "var(--ff-heading-size)" }}
        >
          Ringkasan Klien &amp; Pemantauan Kepatuhan
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-400">
          Pantau aktivitas klien, tingkat kepatuhan latihan, dan status plan AI
          mingguan dalam satu dashboard.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="metric-grid">
        {metrics.map(({ label, value, note, Icon }) => (
          <article
            key={label}
            className="min-w-0 rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4 transition hover:border-[#12e6df]/40"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-gray-400">{label}</p>
              <Icon
                className="icon text-[#12e6df]"
                aria-hidden="true"
              />
            </div>

            <p className="my-3 text-3xl font-bold">{value}</p>
            <p className="text-xs text-[#12e6df]">{note}</p>
          </article>
        ))}
      </div>

      {/* Attention Notice */}
      {needsAttention > 0 && (
        <section className="mt-6 rounded-xl border border-red-400/20 bg-red-400/5 p-4 md:p-5">
          <div className="flex flex-wrap items-start gap-3">
            <AlertTriangle
              className="icon text-xl text-red-300"
              aria-hidden="true"
            />

            <div className="min-w-0 flex-1">
              <h2 className="font-semibold text-red-300">
                Clients Requiring Attention
              </h2>

              <p className="mt-1 text-sm leading-6 text-gray-400">
                {needsAttention} client
                {needsAttention > 1 ? "s need" : " needs"} a
                compliance review. Check their progress and update
                their plans where necessary.
              </p>
            </div>

            <span className="rounded-full bg-red-400/10 px-3 py-1 text-xs font-semibold text-red-300">
              {needsAttention} pending
            </span>
          </div>
        </section>
      )}

      {/* Client Compliance */}
      <section className="mt-6 rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold">Client Compliance</h2>
            <p className="mt-1 text-sm text-gray-400">
              Client list and their current progress.
            </p>
          </div>

          <span className="text-xs text-gray-500">
            {totalClients} clients
          </span>
        </div>

        {totalClients === 0 ? (
          <EmptyState
            title="Belum Ada Klien"
            description="Tambahkan klien untuk melihat compliance di sini."
          />
        ) : (
          <div className="table-wrapper mt-5">
            <table>
              <thead>
                <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wide text-gray-400">
                  <th className="p-3">Client</th>
                  <th className="p-3">Days Tracked</th>
                  <th className="p-3">Compliance</th>
                  <th className="p-3">Plan Status</th>
                </tr>
              </thead>

              <tbody>
                {clients.map((client) => {
                  const rate = getRate(client);
                  const status = client.stats?.status || "red";
                  const clientId = client.client_id ?? client.id;
                  const clientName =
                    client.client_name ||
                    client.client_email ||
                    "Client";

                  return (
                    <tr
                      key={clientId}
                      className="border-b border-white/5 text-sm last:border-0"
                    >
                      <td className="whitespace-nowrap p-3 font-medium">
                        {clientId ? (
                          <Link
                            href={`/clients/${clientId}`}
                            className="hover:text-[#12e6df]"
                          >
                            {clientName}
                          </Link>
                        ) : (
                          clientName
                        )}

                        <span className="ml-2 text-xs text-gray-500">
                          {client.client_email}
                        </span>
                      </td>

                      <td className="whitespace-nowrap p-3 text-gray-400">
                        {client.stats?.daysTracked ?? 0}/7 days
                      </td>

                      <td className="min-w-36 p-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="h-1.5 min-w-16 flex-1 overflow-hidden rounded-full bg-white/10"
                            role="progressbar"
                            aria-label={`${clientName} compliance`}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={rate}
                          >
                            <div
                              className="h-full rounded-full bg-[#12e6df]"
                              style={{
                                width: `${Math.max(0, Math.min(rate, 100))}%`,
                              }}
                            />
                          </div>

                          <span className="text-xs text-[#12e6df]">
                            {rate}%
                          </span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap p-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            statusClass[status] || statusClass.red
                          }`}
                        >
                          {statusLabel[status] || "Attention"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* AI Drafts and Workout Logs */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="min-w-0 rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4 md:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold">AI Plan Drafts</h2>
              <p className="mt-1 text-sm text-gray-400">
                Review AI-generated plans awaiting approval.
              </p>
            </div>

            <Link
              href="/ai-plan-reviewer"
              className="text-xs font-semibold text-[#12e6df]"
            >
              Review →
            </Link>
          </div>

          {draftPlans.length === 0 ? (
            <EmptyState
              title="Belum Ada Draf Program AI"
              description="Draf program AI akan muncul di sini."
            />
          ) : (
            <ul className="mt-4 space-y-2">
              {draftPlans.map((plan) => (
                <li
                  key={plan.id}
                  className="rounded-lg border border-white/10 bg-white/[0.03] p-3 text-sm"
                >
                  <p className="font-semibold">
                    Week {plan.weekNumber ?? plan.week_number ?? "-"}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {plan.startDate ?? plan.start_date ?? "-"} →{" "}
                    {plan.endDate ?? plan.end_date ?? "-"} · status{" "}
                    {plan.status}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="min-w-0 rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4 md:p-5">
          <h2 className="text-lg font-bold">Pintasan Cepat Trainer</h2>

          <p className="mt-1 text-sm text-gray-400">
            Akses cepat ke modul manajemen program dan pemantauan klien.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Link
              href="/ai-plan-reviewer"
              className="rounded-lg border border-white/10 bg-white/[0.03] p-3.5 transition hover:border-[#12e6df]/40"
            >
              <p className="text-sm font-semibold text-white">Review Plan AI</p>
              <p className="mt-1 text-xs text-gray-400">
                Susun, ubah, dan publikasikan program mingguan.
              </p>
            </Link>
            <Link
              href="/nutrition-plans"
              className="rounded-lg border border-white/10 bg-white/[0.03] p-3.5 transition hover:border-[#12e6df]/40"
            >
              <p className="text-sm font-semibold text-white">Nutrisi &amp; Makro</p>
              <p className="mt-1 text-xs text-gray-400">
                Pantau asupan harian dan catat makanan kustom klien.
              </p>
            </Link>
            <Link
              href="/client-progress"
              className="rounded-lg border border-white/10 bg-white/[0.03] p-3.5 transition hover:border-[#12e6df]/40"
            >
              <p className="text-sm font-semibold text-white">Progres Klien</p>
              <p className="mt-1 text-xs text-gray-400">
                Lihat grafik berat badan dan langkah harian.
              </p>
            </Link>
            <Link
              href="/workout-library"
              className="rounded-lg border border-white/10 bg-white/[0.03] p-3.5 transition hover:border-[#12e6df]/40"
            >
              <p className="text-sm font-semibold text-white">Katalog Latihan</p>
              <p className="mt-1 text-xs text-gray-400">
                Jelajahi 2.874 referensi gerakan sesuai level &amp; alat.
              </p>
            </Link>
          </div>
        </section>
      </div>

      {/* Compliance Insights */}
      {totalClients > 0 && (
        <section className="mt-6 rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4 md:p-6">
          <h2 className="text-lg font-bold">Ringkasan Kepatuhan</h2>

          <p className="mt-1 text-sm text-gray-400">
            Ringkasan berdasarkan data aktif klien binaan Anda.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-white/[0.03] p-4">
              <p className="text-sm text-gray-400">
                Kepatuhan Tertinggi
              </p>
              <p className="mt-2 font-semibold">
                {highest?.client_name || "-"}
              </p>
              <p className="mt-1 text-sm text-[#12e6df]">
                {highest ? getRate(highest) : 0}% kepatuhan
              </p>
            </div>

            <div className="rounded-lg bg-white/[0.03] p-4">
              <p className="text-sm text-gray-400">Perlu Ditinjau</p>
              <p className="mt-2 font-semibold">
                {lowestReview?.client_name || "Tidak ada"}
              </p>
              <p className="mt-1 text-sm text-amber-300">
                {lowestReview
                  ? `${getRate(lowestReview)}% kepatuhan`
                  : "Semua klien aktif baik"}
              </p>
            </div>

            <div className="rounded-lg bg-white/[0.03] p-4">
              <p className="text-sm text-gray-400">Average Rate</p>
              <p className="mt-2 text-2xl font-bold">{avgRate}%</p>
              <p className="mt-1 text-xs text-gray-500">
                Calculated from {totalClients} clients
              </p>
            </div>
          </div>
        </section>
      )}
    </>
  );
}