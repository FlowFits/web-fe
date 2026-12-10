import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Check,
  ClipboardCheck,
  Dumbbell,
  Flame,
  Footprints,
  Monitor,
  Salad,
  Smartphone,
  Users,
} from "lucide-react";

const flagship = {
  icon: ClipboardCheck,
  label: "Minggu pertama",
  title: "Program minggu pertama langsung siap",
  description:
    "Setelah onboarding, FlowFits menyusun jadwal latihan dan rencana makan minggu pertama. Kamu bisa mulai hari itu juga, tanpa menunggu trainer.",
};

const features = [
  {
    icon: Dumbbell,
    title: "Latihan sesuai alat dan level",
    description:
      "Gerakan dipilih dari katalog yang sama dengan yang dipakai trainer, sesuai level dan alat yang kamu punya.",
  },
  {
    icon: Salad,
    title: "Nutrisi dan makro harian",
    description:
      "Target kalori dan makro disusun dari profil tubuh dan pola makan, lalu bisa diubah trainer setelah kamu terhubung.",
  },
  {
    icon: BarChart3,
    title: "Progres dalam satu linimasa",
    description:
      "Latihan, langkah, kalori, dan berat badan tercatat di satu tempat.",
  },
  {
    icon: Users,
    title: "Pendampingan trainer",
    description:
      "Hubungkan akun dengan trainer lewat kode undangan agar program ditinjau dan disesuaikan.",
  },
  {
    icon: Activity,
    title: "Evaluasi tiap pekan",
    description:
      "Skor kepatuhan dan catatan evaluasi trainer menjaga ritme latihan tetap konsisten.",
  },
];

const steps = [
  {
    number: "01",
    title: "Unduh aplikasi",
    description:
      "Minta tautan pemasangan dari trainer atau admin FlowFits, lalu pasang aplikasi di ponsel.",
  },
  {
    number: "02",
    title: "Lengkapi profil",
    description:
      "Isi tujuan, data tubuh, tingkat aktivitas, alat latihan, dan preferensi makanan.",
  },
  {
    number: "03",
    title: "Jalani minggu pertama",
    description:
      "Program latihan dan rencana makan minggu pertama disusun otomatis, jadi kamu bisa mulai hari itu juga.",
  },
  {
    number: "04",
    title: "Hubungkan trainer",
    description:
      "Masukkan kode trainer saat kamu siap didampingi untuk penyesuaian program dan evaluasi rutin.",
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
    <main className="min-h-screen bg-[#101213] text-white">
      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#101213]/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 lg:px-10">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <Logo />
            <div className="min-w-0">
              <p className="text-base font-extrabold leading-none tracking-tight sm:text-lg">
                FlowFits
              </p>
              <p className="mt-1 hidden text-xs text-zinc-400 sm:block">
                Better Plan, Healthier You
              </p>
            </div>
          </Link>

          <div className="hidden items-center gap-8 lg:flex">
            {[
              { href: "#fitur", label: "Fitur" },
              { href: "#cara-kerja", label: "Cara kerja" },
              { href: "#platform", label: "Untuk klien dan trainer" },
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
              className="inline-flex items-center whitespace-nowrap rounded-lg border border-white/12 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-[#12E6DF]/50 hover:text-[#12E6DF] sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <span className="sm:hidden">Masuk</span>
              <span className="hidden sm:inline">Portal trainer</span>
            </Link>
            <Link
              href="/get-started"
              className="inline-flex items-center whitespace-nowrap rounded-lg bg-[#12E6DF] px-4 py-2 text-xs font-bold text-[#0A1011] transition hover:bg-[#52EFEA] sm:px-5 sm:py-2.5 sm:text-sm"
            >
              Mulai dari aplikasi
            </Link>
          </div>
        </div>

        {/* Navigasi mobile: details/summary supaya tetap bisa dipakai tanpa JS. */}
        <details className="border-t border-white/10 lg:hidden">
          <summary className="cursor-pointer list-none px-5 py-3 text-sm font-semibold text-zinc-200">
            Menu
          </summary>
          <div className="flex flex-col gap-1 px-5 pb-4">
            <a href="#fitur" className="rounded-lg py-2 text-sm text-zinc-300">
              Fitur
            </a>
            <a
              href="#cara-kerja"
              className="rounded-lg py-2 text-sm text-zinc-300"
            >
              Cara kerja
            </a>
            <a
              href="#platform"
              className="rounded-lg py-2 text-sm text-zinc-300"
            >
              Untuk klien dan trainer
            </a>
          </div>
        </details>
      </nav>

      {/* HERO */}
      <section className="relative">
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 lg:grid-cols-2 lg:px-10 lg:py-24">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#12E6DF]">
              Platform latihan dan nutrisi
            </p>

            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
              Rencana latihan dan nutrisi{" "}
              <span className="text-[#12E6DF]">lebih terarah</span> setiap pekan
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400">
              FlowFits memadukan program minggu pertama yang disusun otomatis
              untuk klien di aplikasi mobile dengan dashboard review program untuk
              personal trainer di web.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/get-started"
                className="inline-flex items-center gap-2 rounded-lg bg-[#12E6DF] px-6 py-3.5 text-sm font-bold text-[#0A1011] transition hover:bg-[#52EFEA]"
              >
                <span>Mulai dari aplikasi</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#181B1D] px-6 py-3.5 text-sm font-semibold text-white transition hover:border-[#12E6DF]/50 hover:text-[#12E6DF]"
              >
                <span>Buka portal trainer</span>
              </Link>
            </div>

            <div className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-white/[0.08] pt-6">
              <div>
                <p className="font-mono text-2xl font-bold text-white">Minggu 1</p>
                <p className="mt-0.5 text-xs text-zinc-400">Program dari AI</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-[#12E6DF]">30 hari</p>
                <p className="mt-0.5 text-xs text-zinc-400">Analitik dan tren</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-white">2 arah</p>
                <p className="mt-0.5 text-xs text-zinc-400">Sinkron ponsel dan web</p>
              </div>
            </div>
          </div>

          {/* Contoh tampilan aplikasi klien. */}
          <div className="relative mx-auto w-full max-w-[360px]">
            <div className="relative rounded-2xl border border-white/12 bg-[#141718] p-5 shadow-[0_32px_80px_rgba(0,0,0,0.55)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#12E6DF]">
                    Hari ini, minggu 2
                  </p>
                  <p className="mt-0.5 text-lg font-bold text-white">Halo, Raka</p>
                </div>
                <span className="rounded-md border border-emerald-500/30 bg-emerald-500/12 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-300">
                  92% sesuai target
                </span>
              </div>

              <div className="mt-5 rounded-xl border border-white/[0.08] border-l-[3px] border-l-[#12E6DF] bg-[#1E2124] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#12E6DF]">
                    Latihan aktif
                  </span>
                  <span className="font-mono text-xs text-zinc-400">45 mnt</span>
                </div>
                <p className="mt-1.5 text-base font-bold text-white">
                  Latihan upper body
                </p>
                <p className="mt-0.5 text-xs text-zinc-400">
                  5 gerakan, dumbbell dan bodyweight
                </p>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-4/5 rounded-full bg-[#12E6DF]" />
                </div>
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/[0.08] bg-[#1E2124] p-3.5">
                  <div className="flex items-center justify-between text-zinc-400">
                    <span className="text-xs font-semibold">Langkah</span>
                    <Footprints className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                  </div>
                  <p className="mt-2 font-mono text-xl font-bold tabular-nums text-white">
                    8.420
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">Target 10.000</p>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#1E2124] p-3.5">
                  <div className="flex items-center justify-between text-zinc-400">
                    <span className="text-xs font-semibold">Kalori</span>
                    <Flame className="h-3.5 w-3.5 text-[#12E6DF]" aria-hidden="true" />
                  </div>
                  <p className="mt-2 font-mono text-xl font-bold tabular-nums text-white">
                    1.890
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">dari 2.150 kkal</p>
                </div>
              </div>

              <div className="mt-3.5 flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#181B1D] p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#12E6DF]/12 text-[#12E6DF]">
                  <Activity className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">
                    Program disetujui trainer
                  </p>
                  <p className="truncate text-xs text-zinc-400">
                    Protein +15 g untuk pemulihan
                  </p>
                </div>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-zinc-400">
              Contoh tampilan aplikasi, bukan data pengguna.
            </p>
          </div>
        </div>
      </section>

      {/* PLATFORMS: CLIENT & TRAINER */}
      <section
        id="platform"
        className="scroll-mt-20 border-y border-white/[0.06] bg-[#141718]/60 py-20"
      >
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#12E6DF]">Satu ekosistem</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Dirancang untuk klien dan personal trainer
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.08] bg-[#181B1D] p-7">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#12E6DF]/25 bg-[#12E6DF]/12 text-[#12E6DF]">
                <Smartphone className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-xl font-bold text-white">
                Aplikasi mobile untuk klien
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Fokus pada eksekusi harian: checklist latihan, panduan nutrisi dan
                makanan kustom, pedometer langkah, dan catatan berat badan yang
                tetap jalan tanpa koneksi.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-zinc-300">
                {[
                  "Onboarding cepat dan program minggu pertama langsung siap",
                  "Latihan, kalori, makro, dan langkah tercatat otomatis",
                  "Hubungkan ke trainer kapan saja dengan kode undangan",
                ].map((point) => (
                  <li key={point} className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-[#12E6DF]" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/get-started"
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#12E6DF] hover:underline"
              >
                <span>Panduan mulai untuk klien</span>
              </Link>
            </div>

            <div className="rounded-2xl border border-[#12E6DF]/25 bg-gradient-to-br from-[#181E1F] via-[#181B1D] to-[#141718] p-7">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#12E6DF]/30 bg-[#12E6DF]/15 text-[#12E6DF]">
                <Monitor className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-xl font-bold text-white">
                Web studio untuk personal trainer
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Kelola seluruh klien binaan dari satu workspace: tinjau dan ubah
                draf program, pantau grafik progres 30 hari, dan lihat klien yang
                perlu perhatian lebih dulu.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-zinc-300">
                {[
                  "Tinjau, ubah, dan publikasikan program mingguan",
                  "Grafik kepatuhan, berat badan, dan langkah 30 hari",
                  "Undangan klien dan katalog gerakan latihan",
                ].map((point) => (
                  <li key={point} className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-[#12E6DF]" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/login"
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#12E6DF] hover:underline"
              >
                <span>Masuk ke portal trainer</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES: satu unggulan, sisanya daftar pendukung */}
      <section id="fitur" className="scroll-mt-20 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#12E6DF]">Fitur</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Yang menjaga latihan tetap jalan tiap pekan
            </h2>
          </div>

          <div className="mt-10 rounded-2xl border border-[#12E6DF]/25 bg-[#181B1D] p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#12E6DF]/25 bg-[#12E6DF]/12 text-[#12E6DF]">
                <flagship.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#12E6DF]">
                  {flagship.label}
                </p>
                <h3 className="mt-1 text-xl font-bold text-white">
                  {flagship.title}
                </h3>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-300">
                  {flagship.description}
                </p>
              </div>
            </div>
          </div>

          <ul className="mt-6 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
            {features.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex gap-4">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-zinc-300">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="cara-kerja"
        className="scroll-mt-20 border-t border-white/[0.06] py-20"
      >
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#12E6DF]">Cara kerja</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Dari unduh aplikasi sampai didampingi trainer
            </h2>
          </div>

          <ol className="mt-10 divide-y divide-white/[0.06] border-y border-white/[0.06]">
            {steps.map((step) => (
              <li
                key={step.number}
                className="grid gap-2 py-6 sm:grid-cols-[4rem_1fr] sm:gap-6"
              >
                <span className="font-mono text-sm font-semibold text-zinc-400">
                  {step.number}
                </span>
                <div>
                  <h3 className="text-lg font-bold text-white">{step.title}</h3>
                  <p className="mt-1 max-w-2xl text-sm leading-relaxed text-zinc-400">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="relative overflow-hidden rounded-2xl border border-[#12E6DF]/25 bg-gradient-to-r from-[#162223] via-[#181B1D] to-[#151D26] p-8 sm:p-12">
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Siap menata program untuk klienmu?
                </h2>
                <p className="mt-2 text-sm text-zinc-300">
                  Buat akun trainer, lalu kelola draf program, nutrisi, dan progres
                  klien dari satu tempat.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center rounded-lg bg-[#12E6DF] px-6 py-3 text-sm font-bold text-[#0A1011] transition hover:bg-[#52EFEA]"
                >
                  <span>Daftar trainer</span>
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center rounded-lg border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white transition hover:border-[#12E6DF]/50"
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
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-sm text-zinc-400 sm:flex-row lg:px-10">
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
