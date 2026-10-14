export default function AiPlanReviewerPage() {
  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">AI REVIEWER</p>
          <h1>AI Plan Reviewer</h1>
          <p>Tinjau dan setujui rencana latihan yang digenerate AI untuk setiap klien.</p>
        </div>
      </section>
      <section className="panel" aria-live="polite">
        <div className="state-card">
          <h2>Belum ada rencana untuk direview</h2>
          <p>Rencana AI akan muncul di sini dan menunggu persetujuanmu.</p>
        </div>
      </section>
    </>
  );
}
