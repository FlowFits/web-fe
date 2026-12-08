import Link from "next/link";
import ForgotPasswordForm from "./forgot-password-form";
import { Card } from "../../../components/ui";

export const metadata = { title: "Lupa Password | FlowFits" };

export default function ForgotPasswordPage() {
  return (
    <section className="w-full max-w-[440px]">
      <Card variant="glow" className="p-7 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#12E6DF]">
          VERIFIKASI OTP
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
          Reset Kata Sandi
        </h1>
        <p className="mt-1.5 text-sm text-zinc-400">
          Masukkan email akun Anda untuk menerima kode OTP 6-digit dan mengatur ulang kata sandi.
        </p>

        <div className="mt-6">
          <ForgotPasswordForm />
        </div>

        <div className="mt-6 border-t border-white/[0.08] pt-5 text-center text-xs text-zinc-400">
          <p>
            Ingat kata sandi Anda?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#12E6DF] hover:underline"
            >
              Kembali ke halaman masuk
            </Link>
          </p>
        </div>
      </Card>
    </section>
  );
}
