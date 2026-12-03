
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  AlertCircle,
  Smartphone,
  Zap,
  Gift,
  Bot,
} from "lucide-react";
import { register } from "../../../lib/api";

const CLIENT_RANGES = ["1 – 5", "6 – 20", "21 – 50", "50+"];

const FOCUSES = [
  "Hypertrophy & Bodybuilding",
  "Fat Loss / Weight Management",
  "Strength & Powerlifting",
  "Rehab & Functional",
];

function getPasswordStrength(password) {
  if (!password) return { label: "Belum diisi", level: 0 };

  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const labels = ["Lemah", "Cukup", "Kuat", "Sangat Kuat"];

  return {
    label: labels[Math.max(0, score - 1)],
    level: score,
  };
}

export default function RegisterForm() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [trainerCode, setTrainerCode] = useState("");
  const [selectedFocuses, setSelectedFocuses] = useState([]);
  const [clientRange, setClientRange] = useState("6 – 20");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const strength = getPasswordStrength(password);

  function toggleFocus(focus) {
    setSelectedFocuses((current) =>
      current.includes(focus)
        ? current.filter((item) => item !== focus)
        : [...current, focus]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const form = e.currentTarget;
    const fullName = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();

    if (!fullName || !email || !password) {
      setError("Nama, email, dan kata sandi wajib diisi.");
      return;
    }

    if (password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }

    if (!trainerCode.trim()) {
      setError("Kode akses Trainer wajib diisi.");
      return;
    }

    if (!agreedToTerms) {
      setError("Silakan setujui ketentuan layanan terlebih dahulu.");
      return;
    }

    setLoading(true);

    try {
      await register({
        fullName,
        email,
        password,
        role: "TRAINER",
        trainerCode: trainerCode.trim(),
      });

      router.push("/dashboard");
    } catch (err) {
      setError(err.message || "Gagal membuat akun. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      className="auth-form register-form"
      onSubmit={handleSubmit}
      noValidate
    >
      {error && (
        <div className="auth-error" role="alert">
          <AlertCircle className="icon" />
          <span>{error}</span>
        </div>
      )}

      {/* FULL NAME */}
      <div className="auth-field">
        <div className="auth-field-header">
          <label htmlFor="reg-name">Nama Lengkap & Gelar</label>
          <span>Wajib</span>
        </div>

        <div className="auth-input-wrap">
          <UserRound className="auth-input-icon" />

          <input
            id="reg-name"
            name="name"
            type="text"
            placeholder="Nama lengkap dan gelar Anda"
            autoComplete="name"
            required
          />
        </div>
      </div>

      {/* EMAIL */}
      <div className="auth-field">
        <div className="auth-field-header">
          <label htmlFor="reg-email">Email Bisnis / Pribadi</label>
          <span>Akun Pelatih</span>
        </div>

        <div className="auth-input-wrap">
          <Mail className="auth-input-icon" />

          <input
            id="reg-email"
            name="email"
            type="email"
            placeholder="nama@email.com"
            autoComplete="email"
            required
          />
        </div>
      </div>

      {/* TRAINER ACCESS CODE */}
      <div className="auth-field">
        <div className="auth-field-header">
          <label htmlFor="trainer-code">Kode Akses Trainer</label>
          <span>Wajib</span>
        </div>

        <div className="auth-input-wrap">
          <LockKeyhole className="auth-input-icon" />

          <input
            id="trainer-code"
            name="trainerCode"
            type="password"
            placeholder="Masukkan kode akses Trainer"
            autoComplete="off"
            required
            value={trainerCode}
            onChange={(e) => setTrainerCode(e.target.value)}
          />
        </div>
      </div>

      {/* PHONE */}
      <div className="auth-field">
        <div className="auth-field-header">
          <label htmlFor="reg-phone">Nomor WhatsApp Aktif</label>
          <span>Auto-Nudge Klien</span>
        </div>

        <div className="auth-input-wrap">
          <Smartphone className="auth-input-icon" />

          <span className="register-country-code">+62</span>

          <input
            id="reg-phone"
            name="phone"
            type="tel"
            placeholder="812-3456-7890"
            autoComplete="tel-national"
          />
        </div>
      </div>

      {/* PASSWORD */}
      <div className="auth-field">
        <div className="auth-field-header">
          <label htmlFor="reg-password">Kata Sandi Baru</label>

          <button
            type="button"
            className="auth-password-toggle"
            onClick={() => setShowPassword((value) => !value)}
          >
            {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
            {showPassword ? "Sembunyikan" : "Tampilkan"}
          </button>
        </div>

        <div className="auth-input-wrap">
          <LockKeyhole className="auth-input-icon" />

          <input
            id="reg-password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Minimal 8 karakter unik"
            autoComplete="new-password"
            minLength={8}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="pw-strength">
          <div className="pw-strength-bars">
            {[1, 2, 3, 4].map((number) => (
              <span
                key={number}
                className={
                  strength.level >= number
                    ? `pw-bar pw-bar--${strength.level}`
                    : "pw-bar"
                }
              />
            ))}
          </div>

          <div className="pw-strength-info">
            <span>Kekuatan Sandi: {strength.label}</span>
            <span>Huruf besar, angka & simbol</span>
          </div>
        </div>
      </div>

      {/* CLIENT RANGE */}
      <fieldset className="auth-fieldset">
        <legend>Jumlah Klien yang Sedang Dibina</legend>

        <div className="auth-choice-grid">
          {CLIENT_RANGES.map((range) => {
            const active = clientRange === range;

            return (
              <label
                key={range}
                className={`auth-choice ${
                  active ? "auth-choice--active" : ""
                }`}
              >
                <input
                  type="radio"
                  name="clients"
                  value={range}
                  checked={active}
                  onChange={() => setClientRange(range)}
                />

                <span>{range} Klien</span>

                {active && (
                  <Check className="auth-choice-check" size={15} />
                )}
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* COACHING FOCUS */}
      <fieldset className="auth-fieldset">
        <legend>Fokus Coaching Utama (Multi-select)</legend>

        <div className="auth-chips">
          {FOCUSES.map((focus) => {
            const active = selectedFocuses.includes(focus);

            return (
              <button
                type="button"
                key={focus}
                onClick={() => toggleFocus(focus)}
                className={`auth-chip ${
                  active ? "auth-chip--active" : ""
                }`}
                aria-pressed={active}
              >
                {active && <Check size={13} />}
                {focus}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* TERMS */}
      <label className="auth-checkbox">
        <input
          type="checkbox"
          checked={agreedToTerms}
          onChange={(e) => setAgreedToTerms(e.target.checked)}
          required
        />

        <span>
          Saya menyetujui{" "}
          <a href="#terms" className="auth-link">
            Ketentuan Layanan
          </a>{" "}
          dan{" "}
          <a href="#privacy" className="auth-link">
            Kebijakan Privasi Data Kesehatan Klien
          </a>{" "}
          FlowFits.
        </span>
      </label>

      {/* SUBMIT */}
      <button
        type="submit"
        className="button button-primary auth-submit"
        disabled={loading}
      >
        {loading
          ? "MEMBUAT AKUN..."
          : "BUAT AKUN & MULAI COBA GRATIS"}

        {!loading && <Zap size={17} />}
      </button>

      {/* BENEFITS */}
      <div className="register-benefits">
        <p className="register-benefits-title">
          AKSES LANGSUNG TERMASUK:
        </p>

        <ul>
          <li>
            <Zap size={14} />
            14 hari akses fitur Pro tanpa batasan analitik
          </li>

          <li>
            <Gift size={14} />
            Termasuk akses gratis mobile app untuk 5 klien pertama
          </li>

          <li>
            <Bot size={14} />
            100x kuota AI Gemini 1.5 Pro Plan Generation per bulan
          </li>
        </ul>
      </div>
    </form>
  );
}
