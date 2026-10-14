export default function ClientProgressPage() {
  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">PROGRESS</p>
          <h1>Client Progress</h1>
          <p>Perkembangan berat badan, kekuatan, dan ukuran klien dari waktu ke waktu.</p>
        </div>
      </section>
      <section className="panel" aria-live="polite">
        <div className="state-card">
          <h2>Belum ada data progress</h2>
          <p>Progress klien akan muncul setelah sesi latihan dan pengukuran tercatat.</p>
        </div>
      </section>
    </>
  );
}
