import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0E1011] px-6 py-12">
      <section className="w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#181B1D] p-8 text-center shadow-[0_12px_32px_rgba(0,0,0,0.4)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#12E6DF]/12 text-[#12E6DF]">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="mt-4 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#12E6DF]">
          ERROR 404
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Alamat yang Anda tuju tidak tersedia atau sudah dipindahkan.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#12E6DF] px-5 text-sm font-bold text-[#0A1011] transition hover:bg-[#52EFEA]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Dashboard</span>
        </Link>
      </section>
    </main>
  );
}
