"use client";

import { useState } from "react";
import { DashboardSidebar } from "./dashboard-sidebar";
import { DashboardTopbar } from "./dashboard-topbar";

export function DashboardShell({ children, initialUser = null }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="relative flex min-h-screen bg-[#101213] text-white">
      {/* Subtle ambient top-right radial glow matching mobile FlowFits */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 right-0 h-[420px] w-[420px] rounded-full bg-[#12E6DF]/[0.045] blur-[120px]" />
      </div>

      {menuOpen && (
        <button
          aria-label="Tutup navigasi"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[264px] shrink-0 overflow-y-auto border-r border-white/[0.08] bg-[#141718] p-5 transition-transform duration-200 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <DashboardSidebar
          initialUser={initialUser}
          onNavigate={() => setMenuOpen(false)}
        />
      </aside>

      <section className="relative z-10 flex min-w-0 flex-1 flex-col">
        <DashboardTopbar
          menuOpen={menuOpen}
          onMenuToggle={() => setMenuOpen((open) => !open)}
        />
        <main className="page-content flex-1 py-6 pb-10">
          {children}
        </main>
      </section>
    </div>
  );
}
