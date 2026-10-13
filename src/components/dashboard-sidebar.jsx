import Link from "next/link";
import { Brand } from "@/components/brand";
import { BarChart3, LayoutDashboard, LogOut, Settings, Users } from "lucide-react";

const navigation = [{ href: "/dashboard", label: "Ringkasan", Icon: LayoutDashboard }, { href: "/clients", label: "Klien", Icon: Users }, { href: "/analytics", label: "Analitik", Icon: BarChart3 }, { href: "/settings", label: "Pengaturan", Icon: Settings }];

export function DashboardSidebar() {
  return <aside className="sidebar"><Brand /><nav className="sidebar-nav" aria-label="Navigasi utama">{navigation.map(({ href, label, Icon }) => <Link key={href} href={href} className="nav-link"><Icon className="icon" /><span>{label}</span></Link>)}</nav><div className="sidebar-profile"><Link href="/login" className="logout-link" aria-label="Keluar"><LogOut className="icon" /></Link></div></aside>;
}
