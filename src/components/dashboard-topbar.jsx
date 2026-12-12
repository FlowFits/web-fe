"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCircle2, ClipboardCheck, Mail, Menu, Plus, Search, X } from "lucide-react";
import { api, useUser } from "../lib/api";
import { ROLES, hasAllowedRole } from "../lib/rbac";

export function DashboardTopbar({ menuOpen, onMenuToggle, initialUser = null }) {
  const router = useRouter();
  const storedUser = useUser();
  const user = storedUser || initialUser;
  const isTrainer = hasAllowedRole(user?.role, [ROLES.TRAINER]);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifLoading, setNotifLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loadedOnce, setLoadedOnce] = useState(false);
  const notifRef = useRef(null);

  async function fetchNotifications() {
    const [plansRes, invitesRes] = await Promise.allSettled([
      api("/weekly-plans"),
      api("/trainer/invites"),
    ]);

    const items = [];

    if (plansRes.status === "fulfilled") {
      const plans = plansRes.value?.data?.weeklyPlans ?? [];
      const pendingPlans = plans.filter(
        (p) =>
          p.status === "DRAFT" ||
          p.review_state === "PENDING_REVIEW" ||
          p.review_state === "AI_PUBLISHED_PENDING_EDIT"
      );
      for (const plan of pendingPlans.slice(0, 5)) {
        items.push({
          id: `plan-${plan.id}`,
          type: "plan",
          title: `Plan Minggu ${plan.week_number ?? "-"} menunggu review`,
          subtitle: plan.client_name || plan.client_email || "Klien binaan",
          href: "/ai-plan-reviewer",
        });
      }
    }

    if (invitesRes.status === "fulfilled") {
      const invites = invitesRes.value?.data?.invites ?? [];
      const pendingInvites = invites.filter((inv) => inv.status === "PENDING");
      for (const inv of pendingInvites.slice(0, 5)) {
        items.push({
          id: `invite-${inv.id}`,
          type: "invite",
          title: "Undangan klien belum diterima",
          subtitle: `${inv.client_email || "Klien"} · Kode ${inv.invite_code || "-"}`,
          href: "/clients",
        });
      }
    }

    return items;
  }

  async function loadNotifications() {
    setNotifLoading(true);
    try {
      const items = await fetchNotifications();
      setNotifications(items);
      setLoadedOnce(true);
    } finally {
      setNotifLoading(false);
    }
  }

  useEffect(() => {
    if (!isTrainer) return undefined;
    let active = true;
    fetchNotifications().then((items) => {
      if (!active) return;
      setNotifications(items);
      setLoadedOnce(true);
    });
    return () => {
      active = false;
    };
  }, [isTrainer]);

  useEffect(() => {
    if (!notifOpen) return;
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [notifOpen]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      router.push(`/clients?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/clients");
    }
  }

  function handleToggleNotif() {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next) {
      loadNotifications();
    }
  }

  return (
    <header className="topbar gap-2">
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <button
          type="button"
          aria-label="Buka navigasi"
          aria-expanded={menuOpen}
          onClick={onMenuToggle}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] text-zinc-400 transition hover:bg-white/[0.05] hover:text-white cursor-pointer md:hidden"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>

        {isTrainer && (
          <form className="search-box min-w-0 flex-1 max-w-sm" onSubmit={handleSearchSubmit} role="search">
            <Search className="icon" />
            <label htmlFor="topbar-client-search" className="sr-only">
              Cari klien
            </label>
            <input
              id="topbar-client-search"
              type="search"
              placeholder="Cari klien..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>
        )}
      </div>

      {isTrainer && (
        <div className="topbar-actions">
          <Link
            href="/clients?invite=1"
            aria-label="Undang klien baru"
            className="button button-primary button-compact shrink-0"
          >
            <Plus className="icon" />
            <span className="hidden sm:inline">Klien baru</span>
          </Link>

          <div className="relative" ref={notifRef}>
            <button
              type="button"
              className="icon-button relative"
              aria-label="Notifikasi"
              aria-expanded={notifOpen}
              onClick={handleToggleNotif}
            >
              <Bell className="icon" aria-hidden="true" />
              {notifications.length > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#12e6df]"
                />
              )}
            </button>

            {notifOpen && (
              <div
                role="dialog"
                aria-label="Daftar notifikasi"
                className="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-white/10 bg-[#1c2021] p-3 shadow-2xl"
              >
                <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-sm font-semibold text-white">
                    Notifikasi {notifications.length > 0 ? `(${notifications.length})` : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    aria-label="Tutup notifikasi"
                    className="rounded p-1 text-zinc-400 hover:bg-white/5 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {notifLoading && !loadedOnce ? (
                  <p className="py-6 text-center text-xs text-zinc-400">
                    Memuat notifikasi...
                  </p>
                ) : notifications.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 py-6 text-center">
                    <CheckCircle2 className="h-6 w-6 text-[#12e6df]" aria-hidden="true" />
                    <p className="text-xs text-zinc-400">
                      Semua plan dan undangan sudah beres.
                    </p>
                  </div>
                ) : (
                  <ul className="max-h-72 space-y-1.5 overflow-y-auto">
                    {notifications.map((item) => (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          onClick={() => setNotifOpen(false)}
                          className="flex items-start gap-2.5 rounded-lg p-2 transition hover:bg-white/5"
                        >
                          <span className="mt-0.5 rounded-md bg-[#12e6df]/10 p-1.5 text-[#12e6df]">
                            {item.type === "plan" ? (
                              <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-white">
                              {item.title}
                            </p>
                            <p className="truncate text-xs text-zinc-400">
                              {item.subtitle}
                            </p>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
