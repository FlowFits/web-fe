import Link from "next/link";
import RegisterForm from "./register-form";
import { Card } from "../../../components/ui";

export const metadata = { title: "Daftar | FlowFits" };

export default function RegisterPage() {
  return (
    <section className="w-full max-w-[480px]">
      <Card variant="glow" className="p-7 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#12E6DF]">
          BUAT AKUN TRAINER
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
          Mulai Kelola Klien Anda
        </h1>
        <p className="mt-1.5 text-sm text-zinc-400">
          Halaman ini khusus untuk personal trainer. Akun klien dibuat langsung
          melalui aplikasi mobile FlowFits.
        </p>

        <div className="mt-6">
          <RegisterForm />
        </div>

        <div className="mt-6 space-y-2 border-t border-white/[0.08] pt-5 text-center text-xs text-zinc-400">
          <p>
            Sudah punya akun trainer?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#12E6DF] hover:underline"
            >
              Masuk ke Portal Trainer
            </Link>
          </p>
          <p className="text-zinc-500">
            Anda seorang klien?{" "}
            <Link
              href="/get-started"
              className="font-medium text-zinc-300 hover:text-[#12E6DF] hover:underline"
            >
              Mulai lewat aplikasi mobile
            </Link>
          </p>
        </div>
      </Card>
    </section>
  );
}
