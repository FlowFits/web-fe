export default function DashboardPage() {
  return <>
    <section className="page-heading">
      <div>
        <p className="eyebrow">RINGKASAN</p>
        <h1>Dashboard</h1>
        <p>Ringkasan klien akan tampil di sini setelah data tersedia.</p>
      </div>
    </section>
    <section className="panel client-list" aria-live="polite">
      <div className="state-card">
        <h2>Belum ada data klien</h2>
        <p>Data ringkasan akan muncul setelah klien dan aktivitas tercatat.</p>
      </div>
    </section>
  </>;
}
