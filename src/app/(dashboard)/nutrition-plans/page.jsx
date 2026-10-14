export default function NutritionPlansPage() {
  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">NUTRITION</p>
          <h1>Nutrition &amp; Plans</h1>
          <p>Kelola rencana makan, target makro, dan preferensi diet klien.</p>
        </div>
      </section>
      <section className="panel" aria-live="polite">
        <div className="state-card">
          <h2>Belum ada rencana nutrisi</h2>
          <p>Rencana makan klien akan muncul di sini setelah dibuat.</p>
        </div>
      </section>
    </>
  );
}
