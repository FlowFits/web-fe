export default function AnalyticsPage() {
  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">ANALITIK</p>
          <h1>Analitik klien</h1>
          <p>Grafik berat badan dan langkah klien akan tampil di sini.</p>
        </div>
      </section>
      <section className="panel" aria-live="polite">
        <div className="state-card">
          <h2>Belum ada data analitik</h2>
          <p>Data analitik akan muncul setelah klien mencatat aktivitas harian.</p>
        </div>
      </section>
    </>
  );
}
