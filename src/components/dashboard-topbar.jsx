import Link from "next/link";
import { Bell, Plus, Search } from "lucide-react";

export function DashboardTopbar() {
  return <header className="topbar"><label className="search-box"><Search className="icon" /><span className="sr-only">Cari klien</span><input type="search" placeholder="Cari klien" /><kbd>⌘ K</kbd></label><div className="topbar-actions"><Link href="/clients" className="button button-primary button-compact"><Plus className="icon" /><span>Klien baru</span></Link><button className="icon-button" aria-label="Notifikasi"><Bell className="icon" /></button></div></header>;
}
