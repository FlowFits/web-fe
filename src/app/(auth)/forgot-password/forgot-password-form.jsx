
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  LockKeyhole,
  Mail,
} from "lucide-react";
import { sendOtp, resetPassword } from "../../../lib/api";

const RESEND_COOLDOWN = 60;

export default function ForgotPasswordForm() {
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // OTP countdown
  useEffect(() => {
    if (resendCooldown <= 0) return;

    const timer = setTimeout(() => {
      setResendCooldown((current) => current - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [resendCooldown]);

  // STEP 1: SEND OTP
  async function handleSendOtp(e) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Silakan masukkan email Anda.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      setError("Format email tidak valid.");
      return;
    }

    setLoading(true);

    try {
      await sendOtp(normalizedEmail);

      setEmail(normalizedEmail);
      setStep(2);
      setResendCooldown(RESEND_COOLDOWN);

      setSuccessMsg(
        "Permintaan OTP berhasil dibuat. Untuk pengujian saat ini, periksa terminal backend untuk kode OTP."
      );
    } catch (err) {
      setError(
        err.message ||
          "Gagal memproses permintaan OTP. Pastikan email terdaftar."
      );
    } finally {
      setLoading(false);
    }
  }

  // RESEND OTP
  async function handleResendOtp() {
    if (loading || resendCooldown > 0) return;

    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      await sendOtp(email);

      setOtp("");
      setResendCooldown(RESEND_COOLDOWN);

      setSuccessMsg(
        "Permintaan OTP baru berhasil dibuat. Periksa terminal backend untuk kode OTP."
      );
    } catch (err) {
      setError(err.message || "Gagal mengirim ulang kode OTP.");
    } finally {
      setLoading(false);
    }
  }

  // STEP 2: RESET PASSWORD
  async function handleResetPassword(e) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Masukkan kode OTP yang terdiri dari 6 digit.");
      return;
    }

    if (newPassword.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setLoading(true);

    try {
      await resetPassword(email, otp, newPassword);

      setSuccessMsg(
        "Kata sandi berhasil diperbarui! Mengalihkan ke halaman login..."
      );

      setOtp("");
      setNewPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch (err) {
      setError(
        err.message ||
          "Gagal mereset kata sandi. Pastikan kode OTP benar."
      );
    } finally {
      setLoading(false);
    }
  }

  // CHANGE EMAIL
  function handleChangeEmail() {
    setStep(1);
    setOtp("");
    setError("");
    setSuccessMsg("");
    setResendCooldown(0);
  }

  // STEP 1: EMAIL FORM
  if (step === 1) {
    return (
      <form className="auth-form" onSubmit={handleSendOtp} noValidate>
        {error && (
          <div className="auth-error" role="alert">
            <AlertCircle className="icon" />
            <span>{error}</span>
          </div>
        )}

        <div className="auth-field">
          <div className="auth-field-header">
            <label htmlFor="reset-email">Email Akun</label>
            <span>Wajib</span>
          </div>

          <div className="auth-input-wrap">
            <Mail className="auth-input-icon" />

            <input
              id="reset-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan email yang terdaftar"
              autoComplete="email"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className="button button-primary auth-submit"
          disabled={loading}
        >
          {loading ? "Memproses..." : "Kirim Kode OTP"}
          {!loading && <ArrowRight className="icon" />}
        </button>
      </form>
    );
  }

  // STEP 2: OTP AND PASSWORD FORM
  return (
    <form
      className="auth-form"
      onSubmit={handleResetPassword}
      noValidate
    >
      {error && (
        <div className="auth-error" role="alert">
          <AlertCircle className="icon" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-400 flex items-center gap-2"
          role="status"
          aria-live="polite"
        >
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="text-sm text-gray-400">
        Permintaan reset password untuk:
        <p className="font-semibold text-white mt-1">{email}</p>
      </div>

      {/* OTP */}
      <div className="auth-field">
        <div className="auth-field-header">
          <label htmlFor="reset-otp">Kode OTP (6 Digit)</label>

          <button
            type="button"
            className="text-xs text-gray-400 hover:text-white"
            onClick={handleChangeEmail}
            disabled={loading}
          >
            Ganti Email
          </button>
        </div>

        <div className="auth-input-wrap">
          <KeyRound className="auth-input-icon" />

          <input
            id="reset-otp"
            name="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder="Masukkan 6 digit kode OTP"
            required
            className="tracking-widest font-mono text-center text-lg"
          />
        </div>
      </div>

      {/* RESEND OTP */}
      <div className="flex justify-between items-center text-xs text-gray-400">
        <span>Tidak menerima kode OTP?</span>

        <button
          type="button"
          onClick={handleResendOtp}
          disabled={loading || resendCooldown > 0}
          className="text-[#12E6DF] hover:underline disabled:text-gray-500 disabled:no-underline disabled:cursor-not-allowed"
        >
          {loading
            ? "Memproses..."
            : resendCooldown > 0
              ? `Kirim ulang dalam ${resendCooldown}s`
              : "Kirim Ulang OTP"}
        </button>
      </div>

      {/* NEW PASSWORD */}
      <div className="auth-field">
        <div className="auth-field-header">
          <label htmlFor="reset-password">Kata Sandi Baru</label>
        </div>

        <div className="auth-input-wrap">
          <LockKeyhole className="auth-input-icon" />

          <input
            id="reset-password"
            name="newPassword"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimal 6 karakter"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </div>
      </div>

      {/* CONFIRM PASSWORD */}
      <div className="auth-field">
        <div className="auth-field-header">
          <label htmlFor="reset-confirm-password">
            Konfirmasi Kata Sandi Baru
          </label>
        </div>

        <div className="auth-input-wrap">
          <LockKeyhole className="auth-input-icon" />

          <input
            id="reset-confirm-password"
            name="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Masukkan kembali kata sandi baru"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </div>
      </div>

      {/* SUBMIT */}
      <button
        type="submit"
        className="button button-primary auth-submit"
        disabled={loading}
      >
        {loading ? "Menyimpan..." : "Reset Kata Sandi"}
        {!loading && <ArrowRight className="icon" />}
      </button>
    </form>
  );
}
