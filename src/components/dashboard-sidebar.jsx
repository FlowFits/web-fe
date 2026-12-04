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
  Settings,
  Sparkles,
  UserRound,
  Users,
  Utensils,
} from "lucide-react";
import { logout, useUser } from "../lib/api";

const navigation = [
  { href: "/dashboard", label: "Ringkasan", Icon: LayoutDashboard },
  { href: "/clients", label: "Klien", Icon: Users },
  { href: "/users", label: "Pengguna", Icon: UserRound, adminOnly: true },
  { href: "/nutrition-plans", label: "Nutrisi & Makro", Icon: Utensils },
  { href: "/client-progress", label: "Progres Klien", Icon: LineChart },
  { href: "/analytics", label: "Analitik", Icon: BarChart3 },
  { href: "/workout-library", label: "Katalog Latihan", Icon: Dumbbell },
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
    router.replace("/login");
    router.refresh();
  }

  const isAdmin = user?.role === "ADMIN";
  const visibleNavigation = navigation.filter((item) => !item.adminOnly || isAdmin);

  return (
    <div className="flex h-full flex-col">
      <Brand />

      <p className="mb-3 mt-8 text-xs uppercase tracking-widest text-gray-500">
        {isAdmin ? "Admin Studio" : "Personal Trainer"}
      </p>

      <nav className="space-y-2" aria-label="Navigasi utama">
        {visibleNavigation.map(({ href, label, Icon }) => {
          const isActive =
            pathname === href ||
            (href !== "/dashboard" && pathname.startsWith(`${href}/`));
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={`nav-link${isActive ? " active" : ""}`}
            >
              <Icon className="icon" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-profile mt-6">
        <p className="text-sm font-semibold">
          {user?.full_name || user?.fullName || (isAdmin ? "Admin Studio" : "Personal Trainer")}
        </p>

        <p className="mt-1 text-xs text-gray-400">
          {user?.email || "Akun FlowFits"}
        </p>

        <button
          type="button"
          onClick={handleLogout}
          className="logout-link"
          aria-label="Keluar"
        >
          <LogOut className="icon" />
        </button>
      </div>
    </div>
  );
}
