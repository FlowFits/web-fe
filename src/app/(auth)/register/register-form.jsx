"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { register } from "../../../lib/api";
import { Button, Label } from "../../../components/ui";
import { Dialog } from "../../../components/dialog";

function getPasswordStrength(pw) {
  if (!pw) return { label: "Belum diisi", level: 0, color: "bg-white/10" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ["Lemah", "Cukup", "Kuat", "Sangat Kuat"];
  const colors = ["bg-red-400", "bg-amber-400", "bg-[#12E6DF]", "bg-emerald-400"];
  return {
    label: labels[score - 1] ?? "Lemah",
    level: score,
    color: colors[score - 1] ?? "bg-red-400",
  };
}

export default function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [trainerCode, setTrainerCode] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [legalDialog, setLegalDialog] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const strength = getPasswordStrength(password);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const form = e.currentTarget;
    const fullName = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const pw = form.elements.password.value;

    if (fullName.length < 2) {
      setError("Nama lengkap minimal 2 karakter.");
      return;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Masukkan alamat email yang valid.");
      return;
    }

    if (pw.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }

    if (!agreedToTerms) {
      setError("Anda harus menyetujui ketentuan layanan untuk melanjutkan.");
      return;
    }

    setLoading(true);
    try {
      await register({
        fullName,
        email,
        password: pw,
        role: "TRAINER",
        trainerCode: trainerCode.trim() || undefined,
      });
      toast.success("Akun trainer berhasil dibuat! Selamat datang di FlowFits.");
      router.push("/dashboard");
    } catch (err) {
      setError(err.message || "Gagal membuat akun. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "h-11 w-full rounded-xl border border-white/10 bg-[#121516] pl-10 pr-3.5 text-sm text-white placeholder:text-zinc-400 transition focus:border-[#12E6DF]/70 focus:outline-none focus:ring-2 focus:ring-[#12E6DF]/20";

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
        <Label htmlFor="reg-name">Nama lengkap</Label>
        <div className="relative">
          <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            id="reg-name"
            type="text"
            name="name"
            placeholder="Nama lengkap Anda"
            autoComplete="name"
            required
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="reg-email">Email</Label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            id="reg-email"
            type="email"
            name="email"
            placeholder="nama@email.com"
            autoComplete="email"
            required
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="reg-password">Kata sandi</Label>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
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
            className={`${inputClass} pr-11`}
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

        <div className="mt-2 flex items-center gap-2.5">
          <div className="flex flex-1 gap-1.5">
            {[1, 2, 3, 4].map((n) => (
              <span
                key={n}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  strength.level >= n ? strength.color : "bg-white/10"
                }`}
              />
            ))}
          </div>
          <span className="text-xs font-medium text-zinc-400">
            {strength.label}
          </span>
        </div>
      </div>

      <div>
        <Label htmlFor="register-trainer-code">
          Kode akses trainer (opsional)
        </Label>
        <div className="relative">
          <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            id="register-trainer-code"
            name="trainerCode"
            type="text"
            placeholder="Kode dari admin studio (boleh kosong)"
            value={trainerCode}
            onChange={(e) => setTrainerCode(e.target.value)}
            autoComplete="off"
            className={inputClass}
          />
        </div>
        <p className="mt-1.5 text-xs text-zinc-400">
          Hanya diisi jika studio atau admin FlowFits memberikan kode.
        </p>
      </div>

      <label className="flex cursor-pointer items-start gap-2.5 select-none pt-1 text-xs leading-relaxed text-zinc-300">
        <input
          type="checkbox"
          checked={agreedToTerms}
          onChange={(e) => setAgreedToTerms(e.target.checked)}
          required
          className="peer sr-only"
        />
        <span
          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#12E6DF] ${
            agreedToTerms
              ? "border-[#12E6DF] bg-[#12E6DF] text-[#0A1011]"
              : "border-white/20 bg-[#121516]"
          }`}
        >
          {agreedToTerms && <Check className="h-3 w-3 stroke-[3]" />}
        </span>
        <span>
          Saya menyetujui{" "}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setLegalDialog("terms");
            }}
            className="font-semibold text-[#12E6DF] hover:underline cursor-pointer"
          >
            Ketentuan layanan
          </button>{" "}
          dan{" "}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setLegalDialog("privacy");
            }}
            className="font-semibold text-[#12E6DF] hover:underline cursor-pointer"
          >
            Kebijakan privasi
          </button>{" "}
          FlowFits.
        </span>
      </label>

      <Button type="submit" size="lg" className="w-full mt-2" loading={loading}>
        <span>{loading ? "Memproses..." : "Buat akun"}</span>
        {!loading && <ArrowRight className="h-4 w-4" />}
      </Button>

      <Dialog
        open={Boolean(legalDialog)}
        onClose={() => setLegalDialog(null)}
        title={
          legalDialog === "terms"
            ? "Ketentuan layanan FlowFits"
            : "Kebijakan privasi FlowFits"
        }
      >
        <p className="text-sm leading-relaxed text-zinc-300">
          {legalDialog === "terms"
            ? "Dengan mendaftar sebagai personal trainer di FlowFits, Anda bertanggung jawab meninjau setiap rekomendasi program latihan dan nutrisi AI sebelum dipublikasikan kepada klien binaan Anda. Rekomendasi AI bersifat pendukung dan tidak menggantikan saran medis profesional."
            : "FlowFits menyimpan data akun, profil kesehatan, dan log aktivitas hanya untuk menyusun program latihan, pemantauan progres, dan komunikasi antara trainer dan klien yang terhubung. Data klien hanya dapat diakses oleh klien terkait dan trainer yang terhubung."}
        </p>
        <div className="mt-5 flex justify-end">
          <Button size="sm" onClick={() => setLegalDialog(null)}>
            Mengerti
          </Button>
        </div>
      </Dialog>
    </form>
  );
}
