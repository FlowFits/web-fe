import Link from "next/link";
import { ArrowLeft, Check, Monitor, Smartphone } from "lucide-react";
import { Brand } from "../../components/brand";

export const metadata = {
  title: "Mulai di aplikasi | FlowFits",
  description:
    "Akun klien dibuat di aplikasi FlowFits. Dapatkan program minggu pertama, lalu hubungkan trainer kapan pun.",
};

const steps = [
  {
    title: "Buka aplikasi mobile",
    description:
      "Aplikasi klien FlowFits dipakai di ponsel. Pasang aplikasinya lalu buat akun klien di sana.",
  },
  {
    title: "Lengkapi onboarding",
    description:
      "Isi tujuan, data tubuh, pengalaman latihan, alat yang tersedia, dan preferensi makanan.",
  },
  {
    title: "Terima program minggu pertama",
    description:
      "Program latihan dan rencana makan disusun otomatis setelah onboarding, jadi kamu bisa langsung mulai.",
  },
  {
    title: "Hubungkan trainer",
    description:
      "Setelah minggu pertama, masukkan kode trainer supaya programmu bisa ditinjau dan disesuaikan.",
  },
];

export default function GetStartedPage() {
  return (
    <main className="min-h-screen bg-[#101213] text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-10">
          <Brand href="/" />
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-zinc-300 transition hover:text-[#12E6DF]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke beranda
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl items-start gap-12 px-5 py-16 lg:grid-cols-2 lg:px-10 lg:py-24">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#12E6DF]">Untuk klien</p>

          <h1 className="mt-3 text-4xl font-bold leading-tight sm:text-5xl">
            Mulai di aplikasi FlowFits.
          </h1>

          <p className="mt-5 max-w-xl text-lg leading-8 text-zinc-300">
            Akun klien hanya dibuat di aplikasi mobile. Dashboard web di situs
            ini dipakai personal trainer.
          </p>

          <ol className="mt-9 divide-y divide-white/10">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-4 py-4 first:pt-0">
                <span className="w-6 shrink-0 pt-1 text-sm font-bold text-[#12E6DF]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h2 className="font-semibold">{step.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-zinc-300">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="min-w-0 space-y-5">
          <div className="rounded-2xl border border-white/10 bg-[#181B1D] p-7 sm:p-9">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5">
                <Smartphone className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold text-zinc-300">
                  Aplikasi mobile
                </p>
                <h2 className="mt-1 text-xl font-bold">Minta tautan pemasangan</h2>
              </div>
            </div>

            <p className="mt-5 text-sm leading-7 text-zinc-300">
              Tautan pemasangan aplikasi dikirim oleh trainer atau admin
              FlowFits lewat email undangan. Kalau belum menerimanya, hubungi
              trainer yang mengundang kamu.
            </p>

            <div className="mt-5 space-y-2.5 border-t border-white/10 pt-5 text-sm text-zinc-300">
              {[
                "Sudah terpasang? Buka aplikasi dan masuk.",
                "Baru di sini? Buat akun klien di dalam aplikasi.",
                "Punya kode trainer? Masukkan setelah minggu pertama.",
              ].map((item) => (
                <p key={item} className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#12E6DF]"
                    aria-hidden="true"
                  />
                  {item}
                </p>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#0F7C80] bg-[#0F7C80]/10 p-7 sm:p-9">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5">
                <Monitor className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold text-zinc-300">
                  Personal trainer
                </p>
                <h2 className="mt-1 text-xl font-bold">
                  Mencari dashboard trainer?
                </h2>
              </div>
            </div>

            <p className="mt-5 text-sm leading-7 text-zinc-200">
              Trainer memakai dashboard web untuk memantau klien, meninjau
              program AI, dan mengelola program lanjutan.
            </p>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Link
                href="/login"
                className="inline-flex flex-1 items-center justify-center rounded-lg border border-[#12E6DF]/60 px-5 py-3 text-sm font-bold text-[#12E6DF] transition hover:bg-[#12E6DF]/10"
              >
                Masuk portal trainer
              </Link>
              <Link
                href="/register"
                className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#12E6DF] px-5 py-3 text-sm font-bold text-[#101313] transition hover:bg-[#67F2ED]"
              >
                Buat akun trainer
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
