import Link from "next/link";

export default function NotFound() {
  return <main className="state-page"><section className="state-card"><p className="eyebrow">404</p><h1>Halaman tidak ditemukan.</h1><p>Alamat yang Anda tuju tidak tersedia atau sudah dipindahkan.</p><Link href="/dashboard" className="button button-primary" style={{ marginTop: "1.5rem" }}>Ke dashboard</Link></section></main>;
}
