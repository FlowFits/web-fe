export default function ClientsPage() {
  return <>
    <section className="page-heading">
      <div>
        <p className="eyebrow">KLIEN</p>
        <h1>Semua klien</h1>
        <p>Daftar klien akan tampil di sini setelah data tersedia.</p>
      </div>
    </section>
    <section className="panel client-list" aria-live="polite">
      <div className="state-card">
        <h2>Belum ada klien</h2>
        <p>Klien yang terdaftar akan muncul di halaman ini.</p>
      </div>
    </section>
  </>;
}
