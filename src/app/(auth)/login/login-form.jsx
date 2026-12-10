"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
} from "lucide-react";
import { toast } from "sonner";
import { login, logout } from "../../../lib/api";
import { Button, Label } from "../../../components/ui";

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
      toast.success("Berhasil masuk ke FlowFits Studio.");
      router.push(data?.role === "ADMIN" ? "/users" : "/dashboard");
    } catch (err) {
      setError(err.message || "Email atau kata sandi salah.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit} noValidate>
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
        <Label htmlFor="login-email">Email</Label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            id="login-email"
            type="email"
            name="email"
            placeholder="nama@email.com"
            autoComplete="email"
            required
            className="h-11 w-full rounded-xl border border-white/10 bg-[#121516] pl-10 pr-3.5 text-sm text-white placeholder:text-zinc-400 transition focus:border-[#12E6DF]/70 focus:outline-none focus:ring-2 focus:ring-[#12E6DF]/20"
          />
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <Label htmlFor="login-password" className="mb-0">
            Kata sandi
          </Label>
          <Link
            href="/forgot-password"
            className="text-xs font-semibold text-[#12E6DF] hover:underline"
          >
            Lupa kata sandi?
          </Link>
        </div>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Masukkan kata sandi"
            autoComplete="current-password"
            required
            className="h-11 w-full rounded-xl border border-white/10 bg-[#121516] pl-10 pr-11 text-sm text-white placeholder:text-zinc-400 transition focus:border-[#12E6DF]/70 focus:outline-none focus:ring-2 focus:ring-[#12E6DF]/20"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={
              showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
            }
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 transition hover:text-white cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 select-none pt-1 text-xs text-zinc-300">
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
          className="peer sr-only"
        />
        <span
          className={`flex h-4 w-4 items-center justify-center rounded border transition peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#12E6DF] ${
            remember
              ? "border-[#12E6DF] bg-[#12E6DF] text-[#0A1011]"
              : "border-white/20 bg-[#121516]"
          }`}
        >
          {remember && <Check className="h-3 w-3 stroke-[3]" />}
        </span>
        <span>Ingat saya selama 30 hari</span>
      </label>

      <Button type="submit" size="lg" className="w-full mt-2" loading={loading}>
        <span>{loading ? "Memproses..." : "Masuk ke dashboard"}</span>
        {!loading && <ArrowRight className="h-4 w-4" />}
      </Button>
    </form>
  );
}
