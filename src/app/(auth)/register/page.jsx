import RegisterForm from "./register-form";

export const metadata = { title: "Daftar | FlowFits" };

export default function RegisterPage() {
  return <section className="login-wrap register-wrap"><div className="login-card register-card"><p className="eyebrow">COACHING PORTAL</p><h1>Buat akun pelatih</h1><p className="login-description">Mulai kelola klien dalam satu tempat.</p><RegisterForm /></div></section>;
}
