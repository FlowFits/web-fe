import Link from "next/link";
import RegisterForm from "./register-form";

export const metadata = { title: "Daftar | FlowFits" };

export default function RegisterPage() {
  return (
    <section className="auth-wrap">
      <div className="auth-card auth-card--wide">
        <p className="auth-eyebrow">BUAT AKUN PELATIH</p>
        <h1 className="auth-heading">Mulai Kelola Klien Anda</h1>
        <p className="auth-subtext">Daftarkan akun untuk mengakses dashboard pelatih FlowFits.</p>
        <RegisterForm />
        <p className="auth-switch">
          Sudah punya akun?{" "}
          <Link href="/login">Masuk ke Portal PT</Link>
        </p>
      </div>
    </section>
  );
}
