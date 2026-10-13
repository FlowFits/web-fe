import Link from "next/link";
import LoginForm from "./login-form";

export const metadata = { title: "Masuk | FlowFits" };

export default function LoginPage() {
  return <section className="login-wrap"><div className="login-card"><p className="eyebrow">PORTAL PELATIH</p><h1>Masuk ke FlowFits</h1><p className="login-description">Kelola klien dan program Anda dalam satu tempat.</p><LoginForm /><Link href="/register" className="button button-secondary auth-register-link">Buat akun baru</Link></div><p className="auth-footer">FlowFits · Personal training platform</p></section>;
}
