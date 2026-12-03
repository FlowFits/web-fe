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
  { href: "/dashboard", label: "Client Overview", Icon: LayoutDashboard },
  { href: "/clients", label: "Clients", Icon: Users },
  { href: "/users", label: "Users", Icon: UserRound, adminOnly: true },
  { href: "/nutrition-plans", label: "Nutrition & Macros", Icon: Utensils },
  { href: "/client-progress", label: "Client Progress", Icon: LineChart },
  { href: "/analytics", label: "Analytics", Icon: BarChart3 },
  { href: "/workout-library", label: "Workout Library", Icon: Dumbbell },
  { href: "/ai-plan-reviewer", label: "AI Plan Reviewer", Icon: Sparkles },
  { href: "/settings", label: "Settings & Profile", Icon: Settings },
];

export function DashboardSidebar({ onNavigate }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useUser();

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
        {isAdmin ? "Studio Admin" : "Personal Trainer"}
      </p>

      <nav className="space-y-2" aria-label="Navigasi utama">
        {visibleNavigation.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={`nav-link${pathname === href ? " active" : ""}`}
          >
            <Icon className="icon" />
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      <div className="sidebar-profile">
        <p className="text-sm font-semibold">
          {user?.full_name || user?.fullName || "Personal Trainer"}
        </p>

        <p className="mt-1 text-xs text-gray-400">
          {user?.email || "FlowFits Account"}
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
