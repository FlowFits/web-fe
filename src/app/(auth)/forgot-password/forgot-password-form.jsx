"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  LockKeyhole,
  Mail,
} from "lucide-react";
import { sendOtp, resetPassword } from "../../../lib/api";
import { Button, Label } from "../../../components/ui";

const INPUT_CLASS =
  "h-11 w-full rounded-xl border border-white/10 bg-[#121516] pl-10 pr-3.5 text-sm text-white placeholder:text-zinc-400 transition focus:border-[#12E6DF]/70 focus:outline-none focus:ring-2 focus:ring-[#12E6DF]/20";

export default function ForgotPasswordForm() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1: Email, 2: OTP & New Password
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resendIn, setResendIn] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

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
      await sendOtp(email);
      setSuccessMsg("Kode OTP 6 digit telah dikirim ke email Anda.");
      setResendIn(60);
      setStep(2);
    } catch (err) {
      setError(err.message || "Gagal mengirim kode OTP. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (resendIn <= 0) return undefined;

    const timer = setInterval(() => {
      setResendIn((value) => (value <= 1 ? 0 : value - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [resendIn]);

  async function handleResendOtp() {
    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      await sendOtp(email);
      setSuccessMsg("Kode OTP baru telah dikirim.");
      setResendIn(60);
    } catch (err) {
      setError(err.message || "Gagal mengirim ulang kode OTP.");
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

    if (newPassword.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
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
        "Kata sandi berhasil diperbarui! Mengalihkan ke halaman masuk..."
      );
      redirectTimerRef.current = setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (err) {
      setError(
        err.message || "Gagal mereset kata sandi. Pastikan kode OTP benar."
      );
    } finally {
      setLoading(false);
    }
  }

  if (step === 1) {
    return (
      <form className="space-y-4" onSubmit={handleSendOtp} noValidate>
        {error && (
          <div
            className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-200"
            role="alert"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <Label htmlFor="reset-email">Email akun</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              id="reset-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              autoComplete="email"
              required
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={loading}
          className="w-full"
        >
          <span>{loading ? "Mengirim OTP..." : "Kirim Kode OTP"}</span>
          {!loading && <ArrowRight className="h-4 w-4" />}
        </Button>
      </form>
    );
  }

  return (
    <form className="space-y-4" onSubmit={handleResetPassword} noValidate>
      {error && (
        <div
          className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-200"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <Label htmlFor="reset-otp" className="mb-0">
            Kode OTP (6 digit)
          </Label>
          <span className="flex items-center gap-3">
            <button
              type="button"
              className="text-xs font-semibold text-[#12E6DF] hover:underline disabled:text-zinc-500 disabled:no-underline cursor-pointer"
              onClick={handleResendOtp}
              disabled={loading || resendIn > 0}
            >
              {resendIn > 0 ? `Kirim ulang (${resendIn}s)` : "Kirim ulang"}
            </button>
            <button
              type="button"
              className="text-xs text-zinc-400 hover:text-white cursor-pointer"
              onClick={() => setStep(1)}
            >
              Ganti email
            </button>
          </span>
        </div>
        <div className="relative">
          <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            id="reset-otp"
            type="text"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            placeholder="123456"
            required
            className={`${INPUT_CLASS} text-center font-mono text-lg tracking-[0.35em]`}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="reset-password">Kata sandi baru</Label>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            id="reset-password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimal 8 karakter"
            required
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="reset-confirm-password">
          Konfirmasi kata sandi baru
        </Label>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            id="reset-confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Ulangi kata sandi baru"
            required
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        loading={loading}
        className="w-full"
      >
        <span>{loading ? "Menyimpan..." : "Reset kata sandi"}</span>
        {!loading && <ArrowRight className="h-4 w-4" />}
      </Button>
    </form>
  );
}
