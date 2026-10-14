export default function WorkoutLibraryPage() {
  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">LIBRARY</p>
          <h1>Workout Library</h1>
          <p>Kumpulan latihan lengkap dengan instruksi, target otot, dan varian.</p>
        </div>
      </section>
      <section className="panel" aria-live="polite">
        <div className="state-card">
          <h2>Belum ada latihan di library</h2>
          <p>Tambahkan latihan atau sinkronkan dari katalog FlowFits.</p>
        </div>
      </section>
    </>
  );
}
