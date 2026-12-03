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
import { register } from "../../../lib/api";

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
  const [trainerCode, setTrainerCode] = useState("");
  const [selectedFocuses, setSelectedFocuses] = useState([]);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [legalDialog, setLegalDialog] = useState(null);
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
    const form = e.currentTarget;
    try {
      await register({
        fullName: form.elements.name.value,
        email: form.elements.email.value,
        password: form.elements.password.value,
        role: "TRAINER",
        trainerCode: trainerCode.trim() || undefined,
      });
      router.push("/dashboard");
    } catch (err) {
      setError(err.message || "Gagal membuat akun. Coba lagi.");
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

      <div className="auth-field">
        <div className="auth-field-header">
          <label htmlFor="register-trainer-code">Kode Akses Trainer</label>
        </div>
        <div className="auth-input-wrap">
          <LockKeyhole className="auth-input-icon" />
          <input
            id="register-trainer-code"
            name="trainerCode"
            type="text"
            placeholder="Masukkan kode akses dari admin/studio"
            value={trainerCode}
            onChange={(e) => setTrainerCode(e.target.value)}
            autoComplete="off"
          />
        </div>
      </div>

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
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setLegalDialog("terms");
            }}
            className="auth-link underline-offset-2 hover:underline"
          >
            Ketentuan Layanan
          </button>{" "}
          dan{" "}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setLegalDialog("privacy");
            }}
            className="auth-link underline-offset-2 hover:underline"
          >
            Kebijakan Privasi
          </button>{" "}
          FlowFits.
        </span>
      </label>

      <button
        type="submit"
        className="button button-primary auth-submit"
        disabled={loading}
      >
        {loading ? "Memproses..." : "Buat Akun & Mulai"}
        {!loading && <ArrowRight className="icon" />}
      </button>

      {legalDialog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={legalDialog === "terms" ? "Ketentuan Layanan" : "Kebijakan Privasi"}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setLegalDialog(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#1c2021] p-6 text-left shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold text-white">
              {legalDialog === "terms" ? "Ketentuan Layanan FlowFits" : "Kebijakan Privasi FlowFits"}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-gray-300">
              {legalDialog === "terms"
                ? "Dengan mendaftar sebagai Personal Trainer di FlowFits, Anda bertanggung jawab meninjau setiap rekomendasi program latihan dan nutrisi AI sebelum dipublikasikan kepada klien binaan Anda. Rekomendasi AI bersifat pendukung dan tidak menggantikan saran medis profesional."
                : "FlowFits menyimpan data akun, profil kesehatan, dan log aktivitas hanya untuk menyusun program latihan, pemantauan progres, dan komunikasi antara trainer dan klien yang terhubung. Data klien hanya dapat diakses oleh klien terkait dan trainer yang terhubung."}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                className="button button-primary button-compact"
                onClick={() => setLegalDialog(null)}
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
