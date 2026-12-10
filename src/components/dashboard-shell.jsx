"use client";

import { useEffect, useRef, useState } from "react";
import { DashboardSidebar } from "./dashboard-sidebar";
import { DashboardTopbar } from "./dashboard-topbar";

export function DashboardShell({ children, initialUser = null }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const asideRef = useRef(null);

  // Drawer mobile: Escape menutup, fokus pindah ke navigasi lalu kembali (R-32).
  useEffect(() => {
    if (!menuOpen) return;

    const previouslyFocused = document.activeElement;
    // Drawer memakai transition-transform; di dev fokus kadang belum bisa
    // dipindah pada frame pertama, jadi dicoba ulang sekali.
    let retry = 0;
    const frame = requestAnimationFrame(() => {
      const target = asideRef.current?.querySelector(
        'a[href], button:not([disabled])'
      );
      target?.focus();
      if (document.activeElement !== target) {
        retry = window.setTimeout(() => target?.focus(), 120);
      }
    });

    function handleKeyDown(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(retry);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [menuOpen]);

  return (
    <div className="relative flex min-h-screen bg-[#101213] text-white">
      {menuOpen && (
        <button
          aria-label="Tutup navigasi"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 md:hidden"
        />
      )}

      <aside
        ref={asideRef}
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
