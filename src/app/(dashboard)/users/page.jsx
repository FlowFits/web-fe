export default function UsersPage() {
  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">PENGGUNA</p>
          <h1>Daftar pengguna</h1>
          <p>Daftar akun klien dan trainer akan tampil di sini.</p>
        </div>
      </section>
      <section className="panel" aria-live="polite">
        <div className="state-card">
          <h2>Belum ada data pengguna</h2>
          <p>Data pengguna akan muncul setelah akun terhubung ke backend.</p>
        </div>
      </section>
    </>
  );
}
