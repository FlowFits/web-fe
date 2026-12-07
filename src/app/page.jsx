import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bot,
  Check,
  Dumbbell,
  Flame,
  Footprints,
  MessageSquare,
  Monitor,
  Salad,
  Smartphone,
  Sparkles,
  Users,
} from "lucide-react";

const features = [
  {
    icon: Dumbbell,
    title: "Program Latihan Terpersonalisasi",
    description:
      "Rekomendasi sesi latihan sesuai tujuan, tingkat pengalaman, ketersediaan alat, dan pemulihan tubuh.",
  },
  {
    icon: Salad,
    title: "Perencanaan Nutrisi & Makro",
    description:
      "Target kalori dan makronutrisi harian disusun berdasarkan profil tubuh, pola makan, serta preferensi bahan.",
  },
  {
    icon: BarChart3,
    title: "Pelacakan Progres Terpadu",
    description:
      "Catat latihan, langkah harian, asupan kalori, dan perubahan berat badan dalam satu linimasa rapi.",
  },
  {
    icon: Bot,
    title: "Minggu Pertama Berbasis AI",
    description:
      "Program minggu pertama langsung dibuat oleh AI setelah onboarding — mulai berlatih tanpa harus menunggu.",
  },
  {
    icon: Users,
    title: "Kolaborasi Trainer Profesional",
    description:
      "Hubungkan akun klien dengan trainer melalui kode undangan agar program terus ditinjau dan disempurnakan.",
  },
  {
    icon: MessageSquare,
    title: "Evaluasi & Laporan Mingguan",
    description:
      "Skor kepatuhan otomatis dan catatan evaluasi trainer untuk menjaga konsistensi setiap pekan.",
  },
];

const steps = [
  {
    number: "01",
    title: "Lengkapi Profil Kesehatan",
    description:
      "Isi tujuan kebugaran, data tubuh, tingkat aktivitas, alat latihan, dan preferensi makanan di aplikasi mobile.",
  },
  {
    number: "02",
    title: "Terima Program AI Minggu Pertama",
    description:
      "FlowFits menyusun jadwal latihan dan rencana makan minggu pertama secara otomatis sesuai profil Anda.",
  },
  {
    number: "03",
    title: "Lanjutkan Bersama Trainer",
    description:
      "Tautkan dengan personal trainer lewat kode undangan untuk penyesuaian program, analitik 30 hari, dan evaluasi rutin.",
  },
];

function Logo({ size = 40 }) {
  return (
    <Image
      src="/flowfits-logo.png"
      width={size}
      height={size}
      alt="FlowFits"
      className="rounded-xl"
      priority
    />
  );
}

export default function Home() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#101213] text-white">
      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#101213]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 lg:px-10">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <Logo />
            <div className="min-w-0">
              <p className="text-base font-extrabold tracking-tight leading-none sm:text-lg">
                FlowFits
              </p>
              <p className="mt-1 hidden font-mono text-[10px] tracking-wider text-zinc-500 sm:block">
                Better Plan, Healthier You
              </p>
            </div>
          </Link>

          <div className="hidden items-center gap-8 lg:flex">
            {[
              { href: "#features", label: "Fitur" },
              { href: "#how-it-works", label: "Cara Kerja" },
              { href: "#platforms", label: "Untuk Klien & Trainer" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-zinc-400 transition hover:text-[#12E6DF]"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              href="/login"
              className="inline-flex items-center whitespace-nowrap rounded-xl border border-white/12 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-[#12E6DF]/50 hover:text-[#12E6DF] sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <span className="sm:hidden">Masuk</span>
              <span className="hidden sm:inline">Portal Trainer</span>
            </Link>
            <Link
              href="/get-started"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#12E6DF] px-4 py-2 text-xs font-bold text-[#0A1011] shadow-[0_0_20px_rgba(18,230,223,0.22)] transition hover:bg-[#52EFEA] sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm"
            >
              Mulai Sekarang
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[-180px] h-[480px] w-[560px] -translate-x-1/2 rounded-full bg-[#0F7C80]/25 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 h-[320px] w-[320px] rounded-full bg-[#12E6DF]/[0.07] blur-[110px]"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 lg:grid-cols-2 lg:px-10 lg:py-24">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#12E6DF]/30 bg-[#12E6DF]/10 px-3.5 py-1.5 text-xs font-semibold text-[#12E6DF]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI Fitness &amp; Trainer Studio Platform</span>
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
              Rencana Latihan &amp; Nutrisi{" "}
              <span className="bg-gradient-to-r from-[#12E6DF] to-[#568FEB] bg-clip-text text-transparent">
                Lebih Terarah
              </span>{" "}
              Setiap Pekan
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400">
              FlowFits memadukan personalisasi berbasis AI untuk klien di aplikasi
              mobile dengan dashboard analitik &amp; review program untuk personal
              trainer di web.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/get-started"
                className="inline-flex items-center gap-2 rounded-xl bg-[#12E6DF] px-6 py-3.5 text-sm font-bold text-[#0A1011] shadow-[0_0_24px_rgba(18,230,223,0.28)] transition hover:bg-[#52EFEA]"
              >
                <span>Mulai Sebagai Klien</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-[#181B1D] px-6 py-3.5 text-sm font-semibold text-white transition hover:border-[#12E6DF]/50 hover:text-[#12E6DF]"
              >
                <span>Daftar Trainer Studio</span>
              </Link>
            </div>

            <div className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-white/[0.08] pt-6">
              <div>
                <p className="font-mono text-2xl font-bold text-white">AI-1st</p>
                <p className="mt-0.5 text-xs text-zinc-500">Program minggu ke-1</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-[#12E6DF]">30h</p>
                <p className="mt-0.5 text-xs text-zinc-500">Analitik &amp; tren klien</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-white">2-Way</p>
                <p className="mt-0.5 text-xs text-zinc-500">Sinkron Mobile &amp; Web</p>
              </div>
            </div>
          </div>

          {/* Mobile App Preview Mockup (Matching FlowFits Mobile Dark Obsidian Aesthetic) */}
          <div className="relative mx-auto w-full max-w-[360px]">
            <div
              aria-hidden="true"
              className="absolute -inset-4 rounded-[44px] bg-gradient-to-tr from-[#12E6DF]/20 via-transparent to-[#568FEB]/20 blur-2xl"
            />
            <div className="relative rounded-[36px] border border-white/12 bg-[#141718] p-5 shadow-[0_32px_80px_rgba(0,0,0,0.65)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-[#12E6DF]">
                    HARI INI · MINGGU 2
                  </p>
                  <p className="mt-0.5 text-lg font-bold text-white">Halo, Raka</p>
                </div>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-300">
                  92% On Track
                </span>
              </div>

              {/* Active Workout Card with signature mobile cyan left-accent */}
              <div className="mt-5 rounded-2xl border border-white/[0.08] border-l-[4px] border-l-[#12E6DF] bg-[#1E2124] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#12E6DF]">
                    LATIHAN AKTIF
                  </span>
                  <span className="font-mono text-xs text-zinc-400">45 mnt</span>
                </div>
                <p className="mt-1.5 text-base font-bold text-white">
                  Upper Body Strength
                </p>
                <p className="mt-0.5 text-xs text-zinc-400">
                  5 gerakan · Dumbbell &amp; Bodyweight
                </p>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-4/5 rounded-full bg-[#12E6DF]" />
                </div>
              </div>

              {/* Daily Metrics Row */}
              <div className="mt-3.5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/[0.08] bg-[#1E2124] p-3.5">
                  <div className="flex items-center justify-between text-zinc-400">
                    <span className="text-[11px] font-semibold">Langkah</span>
                    <Footprints className="h-3.5 w-3.5 text-[#568FEB]" />
                  </div>
                  <p className="mt-2 font-mono text-xl font-bold text-white tabular-nums">
                    8.420
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500">Target 10.000</p>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#1E2124] p-3.5">
                  <div className="flex items-center justify-between text-zinc-400">
                    <span className="text-[11px] font-semibold">Kalori</span>
                    <Flame className="h-3.5 w-3.5 text-[#12E6DF]" />
                  </div>
                  <p className="mt-2 font-mono text-xl font-bold text-white tabular-nums">
                    1.890
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-500">/ 2.150 kcal</p>
                </div>
              </div>

              {/* Trainer Eval Pill */}
              <div className="mt-3.5 flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#181B1D] p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#12E6DF]/12 text-[#12E6DF]">
                  <Activity className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">
                    Program Disetujui Trainer
                  </p>
                  <p className="truncate text-[11px] text-zinc-400">
                    Protein +15g untuk pemulihan optimal
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PLATFORMS: CLIENT & TRAINER */}
      <section id="platforms" className="border-y border-white/[0.06] bg-[#141718]/60 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#12E6DF]">
              EKOSISTEM TERINTEGRASI
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Dirancang untuk Klien &amp; Personal Trainer
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.08] bg-[#181B1D] p-7">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#12E6DF]/25 bg-[#12E6DF]/12 text-[#12E6DF]">
                <Smartphone className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-xl font-bold text-white">
                Aplikasi Mobile untuk Klien
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Fokus pada eksekusi harian: checklist latihan, panduan nutrisi &amp;
                makanan kustom, pedometer langkah, dan catatan berat badan offline-first.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-zinc-300">
                {[
                  "Onboarding cepat & program AI minggu pertama instan",
                  "Pelacakan latihan, kalori, makro, dan langkah otomatis",
                  "Hubungkan ke trainer kapan saja dengan kode undangan",
                ].map((point) => (
                  <li key={point} className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-[#12E6DF]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/get-started"
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#12E6DF] hover:underline"
              >
                <span>Panduan Mulai Klien</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-2xl border border-[#12E6DF]/25 bg-gradient-to-br from-[#181E1F] via-[#181B1D] to-[#141718] p-7">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#568FEB]/30 bg-[#568FEB]/15 text-[#568FEB]">
                <Monitor className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-xl font-bold text-white">
                Web Studio untuk Personal Trainer
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Kelola seluruh klien binaan dari satu workspace: review &amp; override
                draf AI, pantau grafik progres 30 hari, dan deteksi klien berisiko.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-zinc-300">
                {[
                  "Review, edit, dan publikasikan program mingguan AI",
                  "Grafik kepatuhan, berat badan, dan langkah 30 hari",
                  "Manajemen undangan klien & katalog ribuan gerakan",
                ].map((point) => (
                  <li key={point} className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-[#12E6DF]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/login"
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#12E6DF] hover:underline"
              >
                <span>Masuk ke Portal Trainer</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#12E6DF]">
              FITUR UNGGULAN
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Semua yang Dibutuhkan untuk Konsistensi Nyata
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="group rounded-2xl border border-white/[0.08] bg-[#181B1D] p-6 transition-all duration-200 hover:border-[#12E6DF]/35 hover:bg-[#1C2022]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#12E6DF]/20 bg-[#12E6DF]/10 text-[#12E6DF] transition-transform group-hover:scale-105">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="border-t border-white/[0.06] py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#12E6DF]">
              CARA KERJA
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Tiga Langkah Menuju Rutinitas Lebih Sehat
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-white/[0.08] bg-[#181B1D] p-6"
              >
                <span className="font-mono text-3xl font-extrabold text-[#12E6DF]/80">
                  {step.number}
                </span>
                <h3 className="mt-4 text-lg font-bold text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="relative overflow-hidden rounded-3xl border border-[#12E6DF]/25 bg-gradient-to-r from-[#162223] via-[#181B1D] to-[#151D26] p-8 sm:p-12">
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Siap Meningkatkan Kualitas Coaching Anda?
                </h2>
                <p className="mt-2 text-sm text-zinc-300">
                  Buat akun Trainer Studio sekarang dan mulai kelola program AI,
                  nutrisi, serta progres klien dalam satu tempat.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#12E6DF] px-6 py-3 text-sm font-bold text-[#0A1011] shadow-[0_0_24px_rgba(18,230,223,0.25)] transition hover:bg-[#52EFEA]"
                >
                  <span>Daftar Trainer</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white transition hover:border-[#12E6DF]/50"
                >
                  <span>Masuk</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.08] bg-[#0D0F10] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-sm text-zinc-500 sm:flex-row lg:px-10">
          <div className="flex items-center gap-3">
            <Logo size={30} />
            <span className="font-semibold text-zinc-300">FlowFits</span>
            <span>· Better Plan, Healthier You</span>
          </div>
          <p className="text-xs">
            © 2026 FlowFits Platform. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>
    </main>
  );
}
