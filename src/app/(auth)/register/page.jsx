import Link from "next/link";
import RegisterForm from "./register-form";

export const metadata = { title: "Daftar | FlowFits" };

export default function RegisterPage() {
  return (
    <section className="auth-wrap">
      <div className="auth-card auth-card--wide">
        <p className="auth-eyebrow">BUAT AKUN PELATIH</p>
        <h1 className="auth-heading">Mulai Kelola Klien Anda</h1>
        <p className="auth-subtext">
          Halaman ini khusus untuk personal trainer. Klien tidak perlu mendaftar
          di web — akun klien dibuat di aplikasi mobile FlowFits.
        </p>
        <RegisterForm />
        <p className="auth-switch">
          Sudah punya akun trainer?{" "}
          <Link href="/login">Masuk ke Portal PT</Link>
        </p>
        <p className="auth-switch auth-switch--muted">
          Kamu seorang klien?{" "}
          <Link href="/get-started">Mulai lewat aplikasi mobile</Link>
        </p>
      </div>
    </section>
  );
}
