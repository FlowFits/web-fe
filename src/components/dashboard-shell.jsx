"use client";

import { useState } from "react";
import { DashboardSidebar } from "./dashboard-sidebar";
import { DashboardTopbar } from "./dashboard-topbar";

export function DashboardShell({ children, initialUser = null }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      {menuOpen && (
        <button
          aria-label="Tutup navigasi"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 overflow-y-auto border-r border-white/10 bg-[#171b1b] p-5 transition-transform md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <DashboardSidebar
          initialUser={initialUser}
          onNavigate={() => setMenuOpen(false)}
        />
      </aside>

      <section className="min-w-0 flex-1">
        <DashboardTopbar
          menuOpen={menuOpen}
          onMenuToggle={() => setMenuOpen((open) => !open)}
        />
        <main
          className="page-content"
          style={{
            paddingTop: "var(--ff-space-6)",
            paddingBottom: "var(--ff-space-8)",
          }}
        >
          {children}
        </main>
      </section>
    </div>
  );
}
