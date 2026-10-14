"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  AlertCircle,
} from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

const CLIENT_RANGES = ["1 – 5", "6 – 20", "21 – 50", "50+"];
const FOCUSES = [
  "Hypertrophy & Bodybuilding",
  "Fat Loss / Weight Management",
  "Strength & Powerlifting",
  "Rehab & Functional",
];

function getPasswordStrength(pw) {
  if (!pw) return { label: "Belum diisi", level: 0 };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ["Lemah", "Cukup", "Kuat", "Sangat Kuat"];
  return { label: labels[score - 1] ?? "Lemah", level: score };
}

export default function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [selectedFocuses, setSelectedFocuses] = useState([]);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const strength = getPasswordStrength(password);

  function toggleFocus(focus) {
    setSelectedFocuses((curr) =>
      curr.includes(focus) ? curr.filter((f) => f !== focus) : [...curr, focus]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!agreedToTerms) {
      setError("Anda harus menyetujui ketentuan layanan untuk melanjutkan.");
      return;
    }

    setLoading(true);
    const form = new FormData(e.currentTarget);

    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.get("name"),
          email: form.get("email"),
          password: form.get("password"),
          role: "TRAINER",
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.message ?? "Gagal membuat akun. Coba lagi.");
        return;
      }

      // Auto-login after register
      sessionStorage.setItem("ff_token", json.data.token);
      sessionStorage.setItem("ff_user", JSON.stringify(json.data.user));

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

      {/* Full name */}
      <div className="auth-field">
        <div className="auth-field-header">
          <label htmlFor="reg-name">Nama Lengkap</label>
        </div>
        <div className="auth-input-wrap">
          <UserRound className="auth-input-icon" />
          <input
            id="reg-name"
            type="text"
            name="name"
            placeholder="Nama Anda"
            autoComplete="name"
            required
          />
        </div>
      </div>

      {/* Email */}
      <div className="auth-field">
        <div className="auth-field-header">
          <label htmlFor="reg-email">Email</label>
        </div>
        <div className="auth-input-wrap">
          <Mail className="auth-input-icon" />
          <input
            id="reg-email"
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
          <label htmlFor="reg-password">Kata Sandi</label>
        </div>
        <div className="auth-input-wrap">
          <LockKeyhole className="auth-input-icon" />
          <input
            id="reg-password"
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Minimal 8 karakter"
            autoComplete="new-password"
            minLength={8}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
        {/* Password strength */}
        <div className="pw-strength">
          <div className="pw-strength-bars">
            {[1, 2, 3, 4].map((n) => (
              <span
                key={n}
                className={`pw-bar ${strength.level >= n ? `pw-bar--${strength.level}` : ""}`}
              />
            ))}
          </div>
          <span className="pw-strength-label">{strength.label}</span>
        </div>
      </div>

      {/* Client range */}
      <fieldset className="auth-fieldset">
        <legend>Jumlah Klien yang Sedang Dibina</legend>
        <div className="auth-choice-grid">
          {CLIENT_RANGES.map((range) => (
            <label key={range} className="auth-choice">
              <input type="radio" name="clients" value={range} />
              <span>{range} Klien</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Coaching focus */}
      <fieldset className="auth-fieldset">
        <legend>Fokus Coaching Utama</legend>
        <div className="auth-chips">
          {FOCUSES.map((focus) => {
            const active = selectedFocuses.includes(focus);
            return (
              <button
                type="button"
                key={focus}
                onClick={() => toggleFocus(focus)}
                className={`auth-chip ${active ? "auth-chip--active" : ""}`}
              >
                {active && <Check className="auth-chip-check" />}
                {focus}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Terms */}
      <label className="auth-checkbox">
        <input
          type="checkbox"
          checked={agreedToTerms}
          onChange={(e) => setAgreedToTerms(e.target.checked)}
          required
        />
        <span className="auth-checkbox-box">
          {agreedToTerms && <Check className="auth-check-icon" />}
        </span>
        <span>
          Saya menyetujui{" "}
          <a href="#terms" className="auth-link">Ketentuan Layanan</a>{" "}
          dan{" "}
          <a href="#privacy" className="auth-link">Kebijakan Privasi</a>{" "}
          FlowFits.
        </span>
      </label>

      {/* Submit */}
      <button
        type="submit"
        className="button button-primary auth-submit"
        disabled={loading}
      >
        {loading ? "Memproses..." : "Buat Akun & Mulai"}
        {!loading && <ArrowRight className="icon" />}
      </button>
    </form>
  );
}
