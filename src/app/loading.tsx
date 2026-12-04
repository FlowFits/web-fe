export default function Loading() {
  return (
    <main className="page-content space-y-6" aria-label="Memuat halaman">
      <div>
        <div className="skeleton" style={{ height: 20, width: 110 }} />
        <div
          className="skeleton"
          style={{ height: 40, width: "min(360px, 80%)", marginTop: 12 }}
        />
      </div>

      <section className="metric-grid">
        <div className="skeleton" style={{ height: 124 }} />
        <div className="skeleton" style={{ height: 124 }} />
        <div className="skeleton" style={{ height: 124 }} />
        <div className="skeleton" style={{ height: 124 }} />
      </section>

      <section className="content-grid">
        <div className="skeleton" style={{ height: 300 }} />
        <div className="skeleton" style={{ height: 300 }} />
      </section>
    </main>
  );
}
