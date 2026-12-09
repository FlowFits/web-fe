"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DashboardSidebar } from "./dashboard-sidebar";
import { DashboardTopbar } from "./dashboard-topbar";
import { useUser } from "../lib/api";
import {
  getDefaultRouteForRole,
  isRouteAllowedForRole,
  normalizeRole,
} from "../lib/rbac";

export function DashboardShell({ children, initialUser = null }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const storedUser = useUser();
  const user = storedUser || initialUser;
  const role = normalizeRole(user?.role);

  const isAllowed = !role || isRouteAllowedForRole(pathname, role);

  useEffect(() => {
    if (role && !isAllowed) {
      router.replace(getDefaultRouteForRole(role));
    }
  }, [role, isAllowed, router]);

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
        className={`fixed inset-y-0 left-0 z-50 w-[264px] shrink-0 overflow-y-auto border-r border-white/[0.08] bg-[#141718] p-5 transition-transform duration-200 md:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <DashboardSidebar
          initialUser={initialUser}
          onNavigate={() => setMenuOpen(false)}
        />
      </aside>

      <section className="relative z-10 flex min-w-0 flex-1 flex-col md:pl-[264px]">
        <DashboardTopbar
          initialUser={initialUser}
          menuOpen={menuOpen}
          onMenuToggle={() => setMenuOpen((open) => !open)}
        />
        <main className="page-content flex-1 py-6 pb-10">
          {isAllowed ? children : null}
        </main>
      </section>
    </div>
  );
}
