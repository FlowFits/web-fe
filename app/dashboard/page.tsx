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

export default function DashboardPage() {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <main className="min-h-screen bg-[var(--ff-bg)] text-white">
            <div className="flex min-h-screen">
                {/* Mobile backdrop */}
                {menuOpen && (
                    <button
                        aria-label="Close navigation"
                        onClick={() => setMenuOpen(false)}
                        className="fixed inset-0 z-40 bg-black/60 md:hidden"
                    />
                )}

                {/* Sidebar */}
                <aside
                    className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-white/10 bg-[#171b1b] p-5 transition-transform md:static md:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"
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
                                className={`w-full rounded-lg px-3 py-3 text-left text-sm transition ${index === 0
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

                {/* Main content */}
                <section className="min-w-0 flex-1">
                    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#101313]/95 px-4 py-4 backdrop-blur md:px-8">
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
                                <h1 className="text-lg font-bold md:text-xl">
                                    Client Overview
                                </h1>
                            </div>
                        </div>

                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-medium">FlowFits</p>
                            <p className="text-xs text-gray-400">Dashboard</p>
                        </div>
                    </header>

                    <div className="page-content py-6 md:py-8">
                        <div className="mb-6">
                            <p className="text-sm text-[#12e6df]">OVERVIEW</p>
                            <h2
                                className="mt-2 font-bold"
                                style={{ fontSize: "var(--ff-heading-size)" }}
                            >
                                Client Overview & Compliance Monitoring
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-gray-400">
                                Monitor client activity, workout compliance, and AI-generated
                                plan status in one place.
                            </p>
                        </div>

                        <div className="metric-grid">
                            {[
                                { label: "Total Clients", value: "24", note: "Active clients" },
                                { label: "Compliance Rate", value: "82.4%", note: "Overall rate" },
                                { label: "Needs Attention", value: "4", note: "Require review" },
                                { label: "Draft Plans", value: "3", note: "Awaiting approval" },
                            ].map((metric) => (
                                <article
                                    key={metric.label}
                                    className="min-w-0 rounded-xl border border-white/10 bg-[var(--ff-surface)] p-4"
                                >
                                    <p className="text-sm text-gray-400">{metric.label}</p>
                                    <p className="my-3 text-3xl font-bold text-white">
                                        {metric.value}
                                    </p>
                                    <p className="text-xs text-[#12e6df]">{metric.note}</p>
                                </article>
                            ))}
                        </div>

                        <section className="mt-6 rounded-xl border border-white/10 bg-[#1b2020] p-4 md:p-6">
                            <h2 className="text-lg font-bold">Client Compliance</h2>
                            <p className="mt-1 text-sm text-gray-400">
                                Client list and their current progress.
                            </p>

                            <div className="table-wrapper mt-5">
                                <table>
                                    <thead>
                                        <tr className="border-b border-white/10 text-left text-sm text-gray-400">
                                            <th className="p-3">Client</th>
                                            <th className="p-3">Workout</th>
                                            <th className="p-3">Compliance</th>
                                            <th className="p-3">Plan Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {[
                                            ["Bima Sakti", "4/5 sessions", "82%", "Active"],
                                            ["Tren Rukmana", "3/5 sessions", "64%", "Review"],
                                            ["Laras Maharani", "5/5 sessions", "96%", "Active"],
                                        ].map((client) => (
                                            <tr
                                                key={client[0]}
                                                className="border-b border-white/5 text-sm last:border-0"
                                            >
                                                {client.map((value, index) => (
                                                    <td
                                                        key={index}
                                                        className={`p-3 ${index === 2
                                                                ? "font-semibold text-[#12e6df]"
                                                                : "text-gray-300"
                                                            }`}
                                                    >
                                                        {value}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                        <section className="mt-6 rounded-xl bg-[#1b2020] p-4">
                            <h2 className="text-lg font-bold">AI Plan Drafts</h2>
                            <EmptyState
                                title="Belum Ada Draf Program AI"
                                description="Draf program AI akan muncul di sini."
                            />
                        </section>
                    </div>
                </section>
            </div>
        </main>
    );
}
