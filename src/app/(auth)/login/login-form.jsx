"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, Check, LockKeyhole, Mail } from "lucide-react";
import { login } from "../../../lib/api";

export default function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = e.currentTarget;
    const email = form.elements.email.value;
    const password = form.elements.password.value;
    try {
      await login(email, password);
      router.push("/dashboard");
    } catch (err) {
      setError(err.message || "Login gagal");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      {error && <p className="form-error" role="alert">{error}</p>}
      <label>Email<input type="email" name="email" placeholder="name@gmail.com" autoComplete="email" required /><Mail className="input-icon icon" /></label>
      <label>Kata sandi<div className="password-input"><input type={showPassword ? "text" : "password"} name="password" placeholder="Masukkan kata sandi" autoComplete="current-password" required /><LockKeyhole className="input-icon icon" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="show-password">{showPassword ? "Sembunyikan" : "Tampilkan"}</button></div></label>
      <div className="form-options"><label className="remember"><input type="checkbox" defaultChecked /><span><Check className="check-icon" /></span> Ingat saya</label><Link href="/login">Lupa kata sandi?</Link></div>
      <button type="submit" className="button button-primary login-submit" disabled={loading}>
        {loading ? "Memuat..." : <>Masuk <ArrowUpRight className="icon" /></>}
      </button>
    </form>
  );
}
