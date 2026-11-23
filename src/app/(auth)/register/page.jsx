
import Link from "next/link";
import RegisterForm from "./register-form";

export default function RegisterPage() {
  return (
    <div className="register-page">
      <section className="register-content">
        <div className="register-hero">
          <div className="register-badge">
            <span className="register-badge-dot" />
            UJI COBA GRATIS 14 HARI · TANPA KARTU KREDIT
          </div>

          <p className="register-eyebrow">
            BUAT AKUN PELATIH
          </p>

          <h1>Mulai Kelola Klien Anda</h1>

          <p className="register-description">
            Daftarkan akun untuk mengakses dashboard pelatih FlowFits.
          </p>
        </div>

        <RegisterForm />

        <p className="register-login">
          Sudah memiliki akun pelatih?{" "}
          <Link href="/login">
            Masuk ke Portal Pelatih →
          </Link>
        </p>
      </section>
    </div>
  );
}
