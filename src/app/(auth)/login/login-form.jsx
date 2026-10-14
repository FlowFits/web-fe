"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Check, Eye, EyeOff, LockKeyhole, Mail, AlertCircle } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export default function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const email = form.get("email");
    const password = form.get("password");

    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.message ?? "Email atau kata sandi salah.");
        return;
      }

      // Persist token
      const storage = remember ? localStorage : sessionStorage;
      storage.setItem("ff_token", json.data.token);
      storage.setItem("ff_user", JSON.stringify(json.data.user));

      router.push("/dashboard");
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi.");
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

      {/* Email */}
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

      {/* Password */}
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

      {/* Remember me */}
      <label className="auth-checkbox">
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
        />
        <span className="auth-checkbox-box">
          {remember && <Check className="auth-check-icon" />}
        </span>
        <span>Ingat sesi saya selama 30 hari</span>
      </label>

      {/* Submit */}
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
