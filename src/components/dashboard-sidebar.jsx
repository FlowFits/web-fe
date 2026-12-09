"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Brand } from "./brand";
import {
  BarChart3,
  Dumbbell,
  LayoutDashboard,
  LineChart,
  LogOut,
  Salad,
  Settings,
  Sparkles,
  UserRound,
  Users,
  Utensils,
} from "lucide-react";
import { toast } from "sonner";
import { logout, useUser } from "../lib/api";
import { cn } from "../lib/utils";

const navigation = [
  { href: "/dashboard", label: "Ringkasan", Icon: LayoutDashboard },
  { href: "/clients", label: "Klien", Icon: Users },
  { href: "/users", label: "Pengguna", Icon: UserRound, adminOnly: true },
  { href: "/nutrition-plans", label: "Nutrisi & Makro", Icon: Utensils },
  { href: "/client-progress", label: "Progres Klien", Icon: LineChart },
  { href: "/analytics", label: "Analitik", Icon: BarChart3 },
  { href: "/workout-library", label: "Katalog Latihan", Icon: Dumbbell },
  { href: "/food-library", label: "Katalog Makanan", Icon: Salad },
  { href: "/ai-plan-reviewer", label: "Review Plan AI", Icon: Sparkles },
  { href: "/settings", label: "Pengaturan & Profil", Icon: Settings },
];

export function DashboardSidebar({ onNavigate, initialUser = null }) {
  const pathname = usePathname();
  const router = useRouter();
  const storedUser = useUser();
  const user = storedUser || initialUser;

  async function handleLogout() {
    await logout();
    toast.success("Berhasil keluar dari akun.");
    router.replace("/login");
    router.refresh();
  }

  const isAdmin = user?.role === "ADMIN";
  const visibleNavigation = navigation.filter((item) => !item.adminOnly || isAdmin);
  const displayName =
    user?.full_name || user?.fullName || (isAdmin ? "Admin Studio" : "Personal Trainer");
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="flex h-full flex-col">
      <div className="px-1">
        <Brand />
      </div>

      <p className="mb-2.5 mt-7 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
        {isAdmin ? "Admin Studio" : "Trainer Workspace"}
      </p>

      <nav className="space-y-1 flex-1" aria-label="Navigasi utama">
        {visibleNavigation.map(({ href, label, Icon }) => {
          const isActive =
            pathname === href ||
            (href !== "/dashboard" && pathname.startsWith(`${href}/`));
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-[#12E6DF]/12 text-[#12E6DF] font-semibold shadow-[inset_3px_0_0_#12E6DF]"
                  : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  isActive ? "text-[#12E6DF]" : "text-zinc-500 group-hover:text-zinc-200"
                )}
                aria-hidden="true"
              />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 rounded-2xl border border-white/[0.08] bg-[#1A1E20] p-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#12E6DF]/15 border border-[#12E6DF]/30 text-xs font-bold text-[#12E6DF]">
            {initials || "FF"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{displayName}</p>
            <p className="truncate text-xs text-zinc-400">
              {user?.email || "Akun FlowFits"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs font-semibold text-zinc-300 transition-colors hover:border-red-500/35 hover:bg-red-500/12 hover:text-red-300 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );
}
