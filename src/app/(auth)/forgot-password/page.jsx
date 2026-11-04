import Link from "next/link";
import ForgotPasswordForm from "./forgot-password-form";

export const metadata = { title: "Lupa Password | FlowFits" };

export default function ForgotPasswordPage() {
  return (
    <section className="auth-wrap">
      <div className="auth-card">
        <p className="auth-eyebrow">VERIFIKASI OTP</p>
        <h1 className="auth-heading">Reset Kata Sandi</h1>
        <p className="auth-subtext">
          Masukkan email akun Anda untuk menerima kode OTP 6-digit dan mengatur ulang kata sandi.
        </p>
        <ForgotPasswordForm />
        <p className="auth-switch">
          Ingat kata sandi Anda?{" "}
          <Link href="/login">Kembali ke login</Link>
        </p>
      </div>
    </section>
  );
}

