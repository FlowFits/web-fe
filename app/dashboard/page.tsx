"use client";

import EmptyState from "../empty-state";
import { useState } from "react";

const menuItems = [
  "Client Overview",
  "Client Progress",
  "AI Plan Reviewer",
  "Workout Library",
  "Nutrition & Plans",
  "Settings & Profile",
];

const metrics = [
  { label: "Total Clients", value: "24", note: "Active clients", icon: "👥" },
  { label: "Compliance Rate", value: "82.4%", note: "Overall rate", icon: "📈" },
  { label: "Needs Attention", value: "4", note: "Require review", icon: "⚠️" },
  { label: "Draft Plans", value: "3", note: "Awaiting approval", icon: "📋" },
];

const clients = [
  { name: "Bima Sakti", workout: "4/5 sessions", compliance: 82, status: "Active" },
  { name: "Tren Rukmana", workout: "3/5 sessions", compliance: 64, status: "Review" },
  { name: "Laras Maharani", workout: "5/5 sessions", compliance: 96, status: "Active" },
];

export default function DashboardPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="min-h-screen bg-[var(--ff-bg)] text-white">
      <div className="flex min-h-screen">
        {menuOpen && (
          <button
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/60 md:hidden"
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-white/10 bg-[#171b1b] p-5 transition-transform md:sticky md:top-0 md:h-screen ${
            menuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          }`}
        >
          <div className="mb-10 text-xl font-bold">
            <span className="text-[#12e6df]">●</span> FlowFits
          </div>

          <p className="mb-3 text-xs uppercase tracking-widest text-gray-500">
            Personal Trainer
          </p>

          <nav className="space-y-2">
            {menuItems.map((item, index) => (
              <button
                key={item}
                onClick={() => setMenuOpen(false)}
                className={`w-full rounded-lg px-3 py-3 text-left text-sm transition ${
                  index === 0
                    ? "bg-[#12e6df]/10 text-[#12e6df]"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {item}
              </button>
            ))}
          </nav>

          <div className="absolute bottom-5 left-5 right-5 rounded-lg bg-white/5 p-3">
            <p className="text-sm font-semibold">Personal Trainer</p>
            <p className="mt-1 text-xs text-gray-400">FlowFits Account</p>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#17191a]/95 px-4 py-4 backdrop-blur md:px-8">
            <div className="flex items-center gap-3">
              <button
                aria-label="Open navigation"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(!menuOpen)}
                className="rounded-lg border border-white/10 p-2 md:hidden"
              >
                ☰
              </button>
              <div>
                <p className="text-xs text-gray-400">Personal Trainer Portal</p>
                <h1 className="text-lg font-bold md:text-xl">Client Overview</h1>
              </div>
            </div>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">FlowFits</p>
              <p className="text-xs text-gray-400">Dashboard</p>
            </div>
          </header>

          <div className="page-content py-6 md:py-8">
            <div className="mb-6">
              <p className="text-sm font-semibold tracking-widest text-[#12e6df]">
                OVERVIEW
              </p>
              <h2
                className="mt-2 font-bold"
                style={{ fontSize: "var(--ff-heading-size)" }}
              >
                Client Overview & Compliance Monitoring
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-400">
                Monitor client activity, workout compliance, and AI-generated
                plan status in one place.
              </p>
            </div>

            <div className="metric-grid">
              {metrics.map((metric) => (
                <article
                  key={metric.label}
                  className="min-w-0 rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4 transition hover:border-[#12e6df]/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm text-gray-400">{metric.label}</p>
                    <span aria-hidden="true">{metric.icon}</span>
                  </div>
                  <p className="my-3 text-3xl font-bold">{metric.value}</p>
                  <p className="text-xs text-[#12e6df]">{metric.note}</p>
                </article>
              ))}
            </div>

            <section className="mt-6 rounded-xl border border-red-400/20 bg-red-400/5 p-4 md:p-5">
              <div className="flex flex-wrap items-start gap-3">
                <span className="text-xl" aria-hidden="true">⚠️</span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold text-red-300">
                    Clients Requiring Attention
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-gray-400">
                    4 clients need a compliance review. Check their progress
                    and update their plans where necessary.
                  </p>
                </div>
                <span className="rounded-full bg-red-400/10 px-3 py-1 text-xs font-semibold text-red-300">
                  4 pending
                </span>
              </div>
            </section>

            <section className="mt-6 rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4 md:p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold">Client Compliance</h2>
                  <p className="mt-1 text-sm text-gray-400">
                    Client list and their current progress.
                  </p>
                </div>
                <span className="text-xs text-gray-500">3 sample clients</span>
              </div>

              <div className="table-wrapper mt-5">
                <table>
                  <thead>
                    <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wide text-gray-400">
                      <th className="p-3">Client</th>
                      <th className="p-3">Workout</th>
                      <th className="p-3">Compliance</th>
                      <th className="p-3">Plan Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clients.map((client) => (
                      <tr
                        key={client.name}
                        className="border-b border-white/5 text-sm last:border-0"
                      >
                        <td className="whitespace-nowrap p-3 font-medium">
                          {client.name}
                        </td>
                        <td className="whitespace-nowrap p-3 text-gray-400">
                          {client.workout}
                        </td>
                        <td className="min-w-36 p-3">
                          <div className="flex items-center gap-3">
                            <div
                              className="h-1.5 min-w-16 flex-1 overflow-hidden rounded-full bg-white/10"
                              role="progressbar"
                              aria-label={`${client.name} compliance`}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-valuenow={client.compliance}
                            >
                              <div
                                className="h-full rounded-full bg-[#12e6df]"
                                style={{ width: `${client.compliance}%` }}
                              />
                            </div>
                            <span className="text-xs text-[#12e6df]">
                              {client.compliance}%
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap p-3">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                              client.status === "Active"
                                ? "bg-emerald-400/10 text-emerald-300"
                                : "bg-amber-400/10 text-amber-300"
                            }`}
                          >
                            {client.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
              <section className="min-w-0 rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4 md:p-5">
                <h2 className="text-lg font-bold">AI Plan Drafts</h2>
                <p className="mt-1 text-sm text-gray-400">
                  Review AI-generated plans awaiting approval.
                </p>
                <EmptyState
                  title="Belum Ada Draf Program AI"
                  description="Draf program AI akan muncul di sini."
                />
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

            <section className="mt-6 rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4 md:p-6">
              <h2 className="text-lg font-bold">Compliance Insights</h2>
              <p className="mt-1 text-sm text-gray-400">
                Summary based on the sample client data shown above.
              </p>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-lg bg-white/[0.03] p-4">
                  <p className="text-sm text-gray-400">Highest Compliance</p>
                  <p className="mt-2 font-semibold">Laras Maharani</p>
                  <p className="mt-1 text-sm text-[#12e6df]">96% compliance</p>
                </div>
                <div className="rounded-lg bg-white/[0.03] p-4">
                  <p className="text-sm text-gray-400">Needs Review</p>
                  <p className="mt-2 font-semibold">Tren Rukmana</p>
                  <p className="mt-1 text-sm text-amber-300">64% compliance</p>
                </div>
                <div className="rounded-lg bg-white/[0.03] p-4">
                  <p className="text-sm text-gray-400">Average Sample Rate</p>
                  <p className="mt-2 text-2xl font-bold">80.7%</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Calculated from 3 sample clients
                  </p>
                </div>
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
