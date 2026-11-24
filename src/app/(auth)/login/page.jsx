import Link from "next/link";
import LoginForm from "./login-form";

export const metadata = { title: "Masuk | FlowFits" };

export default function LoginPage() {
  return (
    <section className="auth-wrap">
      <div className="auth-card">
        <p className="auth-eyebrow">PORTAL PELATIH</p>
        <h1 className="auth-heading">Selamat Datang Kembali</h1>
        <p className="auth-subtext">Masuk untuk mengelola klien dan program latihan Anda.</p>
        <LoginForm />
        <p className="auth-switch">
          Belum punya akun trainer?{" "}
          <Link href="/register">Daftar sekarang</Link>
        </p>
        <p className="auth-switch auth-switch--muted">
          Klien FlowFits menggunakan aplikasi mobile.{" "}
          <Link href="/get-started">Mulai di sini</Link>
        </p>
      </div>
    </section>
  );
}
