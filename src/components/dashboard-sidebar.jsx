import Link from "next/link";
import { Brand } from "./brand";
import {
  BarChart3,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
} from "lucide-react";

const navigation = [
  { href: "/dashboard", label: "Ringkasan", Icon: LayoutDashboard },
  { href: "/clients", label: "Klien", Icon: Users },
  { href: "/analytics", label: "Analitik", Icon: BarChart3 },
  { href: "/settings", label: "Pengaturan", Icon: Settings },
];

export function DashboardSidebar({ onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <Brand />

      <p className="mb-3 mt-8 text-xs uppercase tracking-widest text-gray-500">
        Personal Trainer
      </p>

      <nav className="space-y-2" aria-label="Navigasi utama">
        {navigation.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className="nav-link"
          >
            <Icon className="icon" />
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      <div className="sidebar-profile">
        <p className="text-sm font-semibold">Personal Trainer</p>
        <p className="mt-1 text-xs text-gray-400">FlowFits Account</p>
        <Link
          href="/login"
          className="logout-link"
          aria-label="Keluar"
        >
          <LogOut className="icon" />
        </Link>
      </div>
    </div>
  );
}
