import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Brand } from "../../components/brand";

export default function AuthLayout({ children }) {
  return (
    <main className="relative flex min-h-screen flex-col bg-[#101213] text-white">
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <Brand href="/" />
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-zinc-300 transition hover:border-[#12E6DF]/40 hover:text-[#12E6DF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kembali ke beranda</span>
        </Link>
      </header>

      <div className="relative z-10 flex flex-1 items-center justify-center px-5 py-8">
        {children}
      </div>

      <footer className="relative z-10 py-6 text-center text-xs text-zinc-400">
        © 2026 FlowFits. Seluruh hak cipta dilindungi.
      </footer>
    </main>
  );
}
