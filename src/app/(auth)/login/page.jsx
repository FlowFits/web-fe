import Link from "next/link";
import LoginForm from "./login-form";
import { Card } from "../../../components/ui";

export const metadata = { title: "Masuk | FlowFits" };

export default function LoginPage() {
  return (
    <section className="w-full max-w-[440px]">
      <Card variant="glow" className="p-7 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#12E6DF]">
          PORTAL TRAINER
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
          Selamat Datang Kembali
        </h1>
        <p className="mt-1.5 text-sm text-zinc-400">
          Masuk untuk mengelola klien, program AI, dan analitik kepatuhan Anda.
        </p>

        <div className="mt-6">
          <LoginForm />
        </div>

        <div className="mt-6 space-y-2 border-t border-white/[0.08] pt-5 text-center text-xs text-zinc-400">
          <p>
            Belum punya akun trainer?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#12E6DF] hover:underline"
            >
              Daftar sekarang
            </Link>
          </p>
          <p className="text-zinc-500">
            Klien FlowFits menggunakan aplikasi mobile.{" "}
            <Link
              href="/get-started"
              className="font-medium text-zinc-300 hover:text-[#12E6DF] hover:underline"
            >
              Mulai di sini
            </Link>
          </p>
        </div>
      </Card>
    </section>
  );
}
