"use client";

import { useEffect, useState } from "react";
import EmptyState from "../../../components/empty-state";
import { api, getUser, useUser } from "../../../lib/api";
import {
  AlertTriangle,
  ClipboardList,
  TrendingUp,
  Users,
} from "lucide-react";

const statusLabel = { green: "Active", yellow: "Review", red: "Attention" };
const statusClass = {
  green: "bg-emerald-400/10 text-emerald-300",
  yellow: "bg-amber-400/10 text-amber-300",
  red: "bg-red-400/10 text-red-300",
};

export default function DashboardPage() {
  const user = useUser();
  const [clients, setClients] = useState([]);
  const [draftPlans, setDraftPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      await Promise.resolve();
      if (cancelled) return;
      const u = user || getUser();
      if (!u?.id) {
        setError("User tidak ditemukan. Silakan login ulang.");
        setLoading(false);
        return;
      }
      try {
        const [cRes, wRes] = await Promise.all([
          api(`/trainer/clients?trainerId=${u.id}`),
          api(`/weekly-plans?trainerId=${u.id}`).catch(() => ({ data: { weeklyPlans: [] } })),
        ]);
        if (cancelled) return;
        setClients(cRes.data.clients || []);
        const plans = wRes.data.weeklyPlans || [];
        setDraftPlans(plans.filter((p) => p.status === "DRAFT"));
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [user]);

  const totalClients = clients.length;
  const avgRate = totalClients
    ? Math.round(clients.reduce((s, c) => s + (c.stats?.completionRate || 0), 0) / totalClients)
    : 0;
  const needsAttention = clients.filter((c) => c.stats?.status !== "green").length;
  const highest = clients.reduce((best, c) =>
    !best || (c.stats?.completionRate || 0) > (best.stats?.completionRate || 0) ? c : best
  , null);
  const lowestReview = clients
    .filter((c) => c.stats?.status !== "green")
    .reduce((worst, c) =>
      !worst || (c.stats?.completionRate || 999) < (worst.stats?.completionRate || 999) ? c : worst
    , null);

  const metrics = [
    { label: "Total Clients", value: String(totalClients), note: "Active clients", Icon: Users },
    { label: "Compliance Rate", value: `${avgRate}%`, note: "Overall rate", Icon: TrendingUp },
    { label: "Needs Attention", value: String(needsAttention), note: "Require review", Icon: AlertTriangle },
    { label: "Draft Plans", value: String(draftPlans.length), note: "Awaiting approval", Icon: ClipboardList },
  ];

  if (loading) {
    return (
      <div className="rounded-xl border border-white/10 bg-[var(--ff-surface)] p-8 text-center text-sm text-gray-400">
        Memuat data klien...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-8 text-center">
        <p className="font-semibold text-red-300">Gagal memuat</p>
        <p className="mt-1 text-sm text-gray-400">{error}</p>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6">
        <p className="text-sm font-semibold tracking-widest text-[#12e6df]">
          OVERVIEW
        </p>
        <h2
          className="mt-2 font-bold"
          style={{ fontSize: "var(--ff-heading-size)" }}
        >
          Client Overview &amp; Compliance Monitoring
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-400">
          Monitor client activity, workout compliance, and AI-generated plan
          status in one place.
        </p>
      </div>

      <div className="metric-grid">
        {metrics.map(({ label, value, note, Icon }) => (
          <article
            key={label}
            className="min-w-0 rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4 transition hover:border-[#12e6df]/40"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-gray-400">{label}</p>
              <Icon className="icon text-[#12e6df]" aria-hidden="true" />
            </div>
            <p className="my-3 text-3xl font-bold">{value}</p>
            <p className="text-xs text-[#12e6df]">{note}</p>
          </article>
        ))}
      </div>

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
                {needsAttention} client{needsAttention > 1 ? "s need" : " needs"} a compliance review.
                Check their progress and update their plans where necessary.
              </p>
            </div>
            <span className="rounded-full bg-red-400/10 px-3 py-1 text-xs font-semibold text-red-300">
              {needsAttention} pending
            </span>
          </div>
        </section>
      )}

      <section className="mt-6 rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold">Client Compliance</h2>
            <p className="mt-1 text-sm text-gray-400">
              Client list and their current progress.
            </p>
          </div>
          <span className="text-xs text-gray-500">{totalClients} clients</span>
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
                  const rate = client.stats?.completionRate ?? 0;
                  const st = client.stats?.status || "red";
                  return (
                    <tr
                      key={client.client_id}
                      className="border-b border-white/5 text-sm last:border-0"
                    >
                      <td className="whitespace-nowrap p-3 font-medium">
                        {client.client_name}
                        <span className="ml-2 text-xs text-gray-500">{client.client_email}</span>
                      </td>
                      <td className="whitespace-nowrap p-3 text-gray-400">
                        {client.stats?.daysTracked ?? 0}/7 days
                      </td>
                      <td className="min-w-36 p-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="h-1.5 min-w-16 flex-1 overflow-hidden rounded-full bg-white/10"
                            role="progressbar"
                            aria-label={`${client.client_name} compliance`}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={rate}
                          >
                            <div
                              className="h-full rounded-full bg-[#12e6df]"
                              style={{ width: `${rate}%` }}
                            />
                          </div>
                          <span className="text-xs text-[#12e6df]">
                            {rate}%
                          </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap p-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass[st]}`}
                        >
                          {statusLabel[st]}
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

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="min-w-0 rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4 md:p-5">
          <h2 className="text-lg font-bold">AI Plan Drafts</h2>
          <p className="mt-1 text-sm text-gray-400">
            Review AI-generated plans awaiting approval.
          </p>
          {draftPlans.length === 0 ? (
            <EmptyState
              title="Belum Ada Draf Program AI"
              description="Draf program AI akan muncul di sini."
            />
          ) : (
            <ul className="mt-4 space-y-2">
              {draftPlans.map((p) => (
                <li
                  key={p.id}
                  className="rounded-lg border border-white/10 bg-white/[0.03] p-3 text-sm"
                >
                  <p className="font-semibold">Week {p.week_number}</p>
                  <p className="mt-1 text-xs text-gray-400">
                    {p.start_date} → {p.end_date} · status {p.status}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="min-w-0 rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4 md:p-5">
          <h2 className="text-lg font-bold">Workout Logs</h2>
          <p className="mt-1 text-sm text-gray-400">
            Recent client workout activity.
          </p>
          <EmptyState
            title="Log Latihan Tidak Ditemukan"
            description="Log latihan klien akan muncul di sini setelah tersedia."
          />
        </section>
      </div>

      {totalClients > 0 && (
        <section className="mt-6 rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4 md:p-6">
          <h2 className="text-lg font-bold">Compliance Insights</h2>
          <p className="mt-1 text-sm text-gray-400">
            Summary based on live client data.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-white/[0.03] p-4">
              <p className="text-sm text-gray-400">Highest Compliance</p>
              <p className="mt-2 font-semibold">{highest?.client_name || "-"}</p>
              <p className="mt-1 text-sm text-[#12e6df]">
                {highest?.stats?.completionRate ?? 0}% compliance
              </p>
            </div>
            <div className="rounded-lg bg-white/[0.03] p-4">
              <p className="text-sm text-gray-400">Needs Review</p>
              <p className="mt-2 font-semibold">{lowestReview?.client_name || "Tidak ada"}</p>
              <p className="mt-1 text-sm text-amber-300">
                {lowestReview ? `${lowestReview.stats.completionRate}% compliance` : "Semua client hijau"}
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
