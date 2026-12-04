"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, AlertCircle, Check, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { login, logout } from "../../../lib/api";

export default function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const form = e.currentTarget;
    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Masukkan alamat email yang valid.");
      return;
    }
    if (!password) {
      setError("Kata sandi wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const data = await login(email, password, remember);
      if (data?.role !== "TRAINER" && data?.role !== "ADMIN") {
        await logout();
        setError(
          "Portal web hanya untuk Personal Trainer. Akun klien silakan masuk melalui aplikasi mobile FlowFits."
        );
        return;
      }
      router.push(data?.role === "ADMIN" ? "/users" : "/dashboard");
    } catch (err) {
      setError(err.message || "Email atau kata sandi salah.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      {error && (
        <div className="auth-error" role="alert">
          <AlertCircle className="icon" />
          <span>{error}</span>
        </div>
      )}

      <div className="auth-field">
        <div className="auth-field-header">
          <label htmlFor="login-email">Email</label>
        </div>
        <div className="auth-input-wrap">
          <Mail className="auth-input-icon" />
          <input
            id="login-email"
            type="email"
            name="email"
            placeholder="nama@email.com"
            autoComplete="email"
            required
          />
        </div>
      </div>

      <div className="auth-field">
        <div className="auth-field-header">
          <label htmlFor="login-password">Kata Sandi</label>
          <Link href="/forgot-password" className="auth-field-link">Lupa Password?</Link>
        </div>
        <div className="auth-input-wrap">
          <LockKeyhole className="auth-input-icon" />
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Masukkan kata sandi"
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            className="auth-toggle-pw"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          >
            {showPassword ? <EyeOff className="icon" /> : <Eye className="icon" />}
          </button>
        </div>
      </div>

      <label className="auth-checkbox">
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
        />
        <span className="auth-checkbox-box">
          {remember && <Check className="auth-check-icon" />}
        </span>
        <span>Ingat saya</span>
      </label>

      <button
        type="submit"
        className="button button-primary auth-submit"
        disabled={loading}
      >
        {loading ? "Memproses..." : "Masuk ke Dashboard"}
        {!loading && <ArrowRight className="icon" />}
      </button>
    </form>
  );
}
