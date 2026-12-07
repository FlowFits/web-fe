import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Brand } from "../../components/brand";

export default function AuthLayout({ children }) {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#101213] text-white">
      {/* Ambient glow matching FlowFits Mobile auth screens */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute left-1/2 top-[-160px] h-[420px] w-[480px] -translate-x-1/2 rounded-full bg-[#0F7C80]/22 blur-[120px]" />
        <div className="absolute bottom-[-120px] right-[-80px] h-[300px] w-[300px] rounded-full bg-[#12E6DF]/[0.06] blur-[100px]" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <Brand href="/" />
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-zinc-300 transition hover:border-[#12E6DF]/40 hover:text-[#12E6DF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
      </header>

      <div className="relative z-10 flex flex-1 items-center justify-center px-5 py-8">
        {children}
      </div>

      <footer className="relative z-10 py-6 text-center text-xs text-zinc-500">
        © 2026 FlowFits Platform. Seluruh hak cipta dilindungi.
      </footer>
    </main>
  );
}
