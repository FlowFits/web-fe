"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Brand } from "./brand";
import {
  BarChart3,
  CalendarRange,
  ClipboardCheck,
  Dumbbell,
  FileBarChart2,
  LayoutDashboard,
  LineChart,
  LogOut,
  Salad,
  Settings,
  UserRound,
  Users,
  Utensils,
} from "lucide-react";
import { toast } from "sonner";
import { logout, useUser } from "../lib/api";
import {
  NAV_ITEMS,
  ROLES,
  filterNavigationByRole,
  getDefaultRouteForRole,
  normalizeRole,
} from "../lib/rbac";
import { cn } from "../lib/utils";

const ICON_MAP = {
  LayoutDashboard,
  Users,
  UserRound,
  Utensils,
  LineChart,
  BarChart3,
  CalendarRange,
  FileBarChart2,
  Dumbbell,
  Salad,
  ClipboardCheck,
  Settings,
};

export function DashboardSidebar({ onNavigate, initialUser = null }) {
  const pathname = usePathname();
  const router = useRouter();
  const storedUser = useUser();
  const [failedAvatarUrl, setFailedAvatarUrl] = useState("");
  const user = storedUser || initialUser;

  async function handleLogout() {
    await logout();
    toast.success("Berhasil keluar dari akun.");
    router.replace("/login");
    router.refresh();
  }

  const role = normalizeRole(user?.role);
  const isAdmin = role === ROLES.ADMIN;
  const visibleNavigation = filterNavigationByRole(NAV_ITEMS, role);
  const brandHref = getDefaultRouteForRole(role);

  const avatarUrl = user?.avatar_url || user?.avatarUrl || "";
  const showAvatar = Boolean(avatarUrl) && failedAvatarUrl !== avatarUrl;

  const displayName =
    user?.full_name ||
    user?.fullName ||
    (isAdmin ? "Admin Studio" : "Personal Trainer");
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="flex h-full flex-col">
      <div className="px-1">
        <Brand href={brandHref} />
      </div>

      <p className="mb-2.5 mt-7 px-3 text-xs font-semibold text-zinc-400">
        {isAdmin ? "Admin studio" : "Ruang kerja trainer"}
      </p>

      <nav className="flex-1 space-y-1" aria-label="Navigasi utama">
        {visibleNavigation.map((item) => {
          const Icon = ICON_MAP[item.icon] || LayoutDashboard;
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" &&
              pathname.startsWith(`${item.href}/`));

          return (
            <div key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors duration-150",
                  isActive
                    ? "bg-[#12E6DF]/12 font-semibold text-[#12E6DF] shadow-[inset_3px_0_0_#12E6DF]"
                    : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0 transition-colors",
                    isActive
                      ? "text-[#12E6DF]"
                      : "text-zinc-500 group-hover:text-zinc-200"
                  )}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </Link>

              {Array.isArray(item.children) && item.children.length > 0 && (
                <div className="mt-1 space-y-1 pl-7">
                  {item.children.map((sub) => {
                    const isSubActive =
                      pathname === sub.href ||
                      pathname.startsWith(`${sub.href}/`);
                    return (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        onClick={onNavigate}
                        className={cn(
                          "block rounded-lg px-3 py-1.5 text-xs font-medium transition",
                          isSubActive
                            ? "bg-[#12E6DF]/10 font-semibold text-[#12E6DF]"
                            : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                        )}
                      >
                        {sub.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="mt-6 rounded-2xl border border-white/[0.08] bg-[#1A1E20] p-3.5">
        <div className="flex items-center gap-3">
          {showAvatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt=""
              width={36}
              height={36}
              onError={() => setFailedAvatarUrl(avatarUrl)}
              className="h-9 w-9 shrink-0 rounded-xl border border-[#12E6DF]/30 object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#12E6DF]/30 bg-[#12E6DF]/15 text-xs font-bold text-[#12E6DF]">
              {initials || "PT"}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">
              {displayName}
            </p>
            <p className="truncate text-xs text-zinc-400">
              {user?.email || "studio@flowfits.id"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs font-semibold text-zinc-300 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );
}
