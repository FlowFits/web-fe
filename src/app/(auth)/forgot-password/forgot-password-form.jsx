"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, AlertCircle, CheckCircle2, KeyRound, LockKeyhole, Mail } from "lucide-react";
import { sendOtp, resetPassword } from "../../../lib/api";

export default function ForgotPasswordForm() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1: Email, 2: OTP & New Password
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [debugOtp, setDebugOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function handleSendOtp(e) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!email) {
      setError("Silakan masukkan email Anda.");
      return;
    }

    setLoading(true);
    try {
      const res = await sendOtp(email);
      if (res?.data?.debugOtp) {
        setDebugOtp(res.data.debugOtp);
      }
      setSuccessMsg("Kode OTP 6-digit telah dikirim ke email Anda.");
      setStep(2);
    } catch (err) {
      setError(err.message || "Gagal mengirim kode OTP. Pastikan email terdaftar.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!otp || otp.length !== 6) {
      setError("Masukkan 6 digit kode OTP.");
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
      setSuccessMsg("Kata sandi berhasil diperbarui! Mengalihkan ke halaman login...");
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (err) {
      setError(err.message || "Gagal mereset kata sandi. Pastikan kode OTP benar.");
    } finally {
      setLoading(false);
    }
  }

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
          </div>
          <div className="auth-input-wrap">
            <Mail className="auth-input-icon" />
            <input
              id="reset-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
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
          {loading ? "Mengirim OTP..." : "Kirim Kode OTP"}
          {!loading && <ArrowRight className="icon" />}
        </button>
      </form>
    );
  }

  return (
    <form className="auth-form" onSubmit={handleResetPassword} noValidate>
      {error && (
        <div className="auth-error" role="alert">
          <AlertCircle className="icon" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {debugOtp && (
        <div className="rounded-xl border border-[#12E6DF]/30 bg-[#12E6DF]/10 p-3 text-xs text-[#12E6DF]">
          💡 <strong>Dev Mode OTP:</strong> {debugOtp} (Gunakan kode ini untuk verifikasi)
        </div>
      )}

      <div className="auth-field">
        <div className="auth-field-header">
          <label htmlFor="reset-otp">Kode OTP (6 Digit)</label>
          <button
            type="button"
            className="text-xs text-gray-400 hover:text-white"
            onClick={() => setStep(1)}
          >
            Ganti Email
          </button>
        </div>
        <div className="auth-input-wrap">
          <KeyRound className="auth-input-icon" />
          <input
            id="reset-otp"
            type="text"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            placeholder="123456"
            required
            className="tracking-widest font-mono text-center text-lg"
          />
        </div>
      </div>

      <div className="auth-field">
        <div className="auth-field-header">
          <label htmlFor="reset-password">Kata Sandi Baru</label>
        </div>
        <div className="auth-input-wrap">
          <LockKeyhole className="auth-input-icon" />
          <input
            id="reset-password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimal 6 karakter"
            required
          />
        </div>
      </div>

      <div className="auth-field">
        <div className="auth-field-header">
          <label htmlFor="reset-confirm-password">Konfirmasi Kata Sandi Baru</label>
        </div>
        <div className="auth-input-wrap">
          <LockKeyhole className="auth-input-icon" />
          <input
            id="reset-confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Ulangi kata sandi baru"
            required
          />
        </div>
      </div>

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

