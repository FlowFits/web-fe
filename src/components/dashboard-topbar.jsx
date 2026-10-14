import Link from "next/link";
import { Bell, Menu, Plus, Search } from "lucide-react";

export function DashboardTopbar({ menuOpen, onMenuToggle }) {
  return (
    <header className="topbar">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Buka navigasi"
          aria-expanded={menuOpen}
          onClick={onMenuToggle}
          className="icon-button md:hidden"
        >
          <Menu className="icon" />
        </button>

        <label className="search-box">
          <Search className="icon" />
          <span className="sr-only">Cari klien</span>
          <input type="search" placeholder="Cari klien" />
        </label>
      </div>

      <div className="topbar-actions">
        <Link
          href="/clients"
          className="button button-primary button-compact"
        >
          <Plus className="icon" />
          <span>Klien baru</span>
        </Link>
        <button type="button" className="icon-button" aria-label="Notifikasi">
          <Bell className="icon" />
        </button>
      </div>
    </header>
  );
}
