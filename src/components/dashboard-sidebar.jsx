import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brand } from "./brand";
import {
  Dumbbell,
  LayoutDashboard,
  LineChart,
  LogOut,
  Salad,
  Settings,
  Sparkles,
} from "lucide-react";

const navigation = [
  { href: "/dashboard", label: "Client Overview", Icon: LayoutDashboard },
  { href: "/client-progress", label: "Client Progress", Icon: LineChart },
  { href: "/ai-plan-reviewer", label: "AI Plan Reviewer", Icon: Sparkles },
  { href: "/workout-library", label: "Workout Library", Icon: Dumbbell },
  { href: "/nutrition-plans", label: "Nutrition & Plans", Icon: Salad },
  { href: "/settings", label: "Settings & Profile", Icon: Settings },
];

export function DashboardSidebar({ onNavigate }) {
  const pathname = usePathname();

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
            className={`nav-link${pathname === href ? " active" : ""}`}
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
