# Delivery Gate, antislop audit 001 (web-fe)

Tanggal: 2026-12-08, diterapkan ulang di atas `origin/main` `b0a1a52` pada 2026-12-09. Lingkup: `web-fe/src` (landing, auth, dashboard). Status: **lulus dengan catatan** (lihat "Catatan dan risiko"). Metode: `next build` + `eslint`, cek kontras manual, dan click-through browser headless (Chrome via CDP) pada 320/390/1440 px.

Design Read yang dipakai: alat kerja trainer, dipakai sambil berdiri di gym dan malam hari, data yang harus dibaca cepat. Dials: **ENERGY 2 / RHYTHM 3 / MOTION 1**. Alasan tertulis ada di kepala `globals.css`.

## Block 1: Hard Gate

| Item | Status | Bukti |
|---|---|---|
| R-02 em dash | PASS | `grep -P "[–—]"` di seluruh `src` → 0 hasil. |
| R-03 overflow/layout mobile | PASS | Landing, login, daftar, lupa sandi, dan mulai-di-aplikasi diukur di 320/390/1440 px: `scrollWidth == clientWidth`. Halaman dashboard dengan data nyata (ringkasan, klien, analitik, progres klien) juga 320/390 tanpa luber; sisanya hanya bisa diukur sebelum API produksi membalas 429 (lihat risiko). Temuan `workout-library` (439 px di 320 dan 390) diperbaiki dengan `grid-cols-1` pada grid kartu (kolom implisit `auto` melebar mengikuti `truncate`), lalu diukur ulang. |
| R-17 angka tanpa sumber | PASS | Angka "2.874" di landing dihapus; "24 dari 2.874 latihan" di katalog kini dari `pagination.total` API. Angka mock hero diberi label "Contoh tampilan aplikasi, bukan data pengguna". |
| R-18 testimoni fiktif | PASS | Tidak ada testimoni, avatar, atau nama pelanggan di seluruh `src`. |
| R-23 aset tanpa instruksi | PASS | Tidak ada logo/avatar/statistik karangan. Placeholder foto profil memakai `https://contoh.com/foto.jpg` yang jelas contoh. |
| R-24 tautan mati | PASS | Semua tautan nav landing punya target `#` yang ada (`#fitur`, `#cara-kerja`, `#platform`); menu mobile memakai `<details>` (bukan lagi tautan tersembunyi), tiap bagian punya `scroll-mt-20` agar judul tidak tertutup nav. |
| R-25 kontras < AA | PASS | Teks redup `text-zinc-400` `#a1a1aa` ≈ 7.1:1 di `#181B1D` dan 7.4:1 di `#101213`; teal `#12E6DF` di `#101213` ≈ 12.1:1; ring fokus `#12E6DF` terukur `rgb(18, 230, 223)` pada input login. `text-gray-500`/`text-gray-600`/`text-zinc-500` untuk teks = 0 di JSX. |
| R-26 kontrol tanpa perilaku | PASS | Tombol "Klien baru" topbar → `/clients?invite=1`; `ClientInviteManager` membaca `?invite=1` saat mount sehingga dialog undangan langsung terbuka (`role=dialog`, `aria-modal=true`), lalu URL dibersihkan ke `/clients`. Escape menutup dialog. |
| R-27 state kosong/loading/error | PASS | `EmptyState` dengan `action` di dashboard (Buka halaman klien), klien, nutrisi, progres klien, dan riwayat program (Buat program AI); error dashboard punya "Coba muat ulang"; `app/loading.tsx` dan `app/error.tsx` ada. |
| R-28 FAQ generik | PASS | Tidak ada FAQ di produk ini. |
| R-32 keyboard & fokus | PASS | Drawer mobile: buka → fokus pindah ke tautan pertama di nav, `body` terkunci, `aria-expanded=true`, Escape menutup, fokus kembali ke tombol "Buka navigasi", `body` terbuka lagi. Ring fokus global 2 px `#12E6DF` terukur pada input login dan register. |
| R-33 patch lewat skrip luar | PASS | Semua perubahan ada di file sumber; tidak ada skrip yang menyuntik CSS/DOM saat runtime. |
| R-34 theme toggle rusak | PASS | Tidak ada toggle tema; satu tema gelap dengan alasan tertulis (R-21). |
| R-35 dijalankan tanpa build/click-through | PASS | `npm run build` (Next 16.3.4) dan `npm run lint` bersih; login nyata lewat form diuji (email + sandi → `/dashboard`), seluruh rute utama dibuka, tanpa error konsol selain rate limit API. |
| R-36 klaim palsu | PASS | Tidak ada klaim keamanan/kepatuhan/performa di copy. |
| R-37 tanpa arah | PASS | Ada Design Read + dials di atas dan di `globals.css`. |
| R-38 konten karangan | PASS | Mock hero diberi label contoh; tidak ada statistik karangan. |
| R-39 atribut aksesibilitas | PASS | `lang="id"`, `<title>` per halaman (Ringkasan, Klien, Analitik, Progres klien, Katalog latihan, Tinjau program AI, Nutrisi dan makro, Pengaturan, Pengguna, Detail klien), semua input punya label, ikon dekoratif `aria-hidden`, `cursor: pointer` pada kontrol, `prefers-reduced-motion` menonaktifkan transisi. |
| R-40 media/performa | PASS | Tidak ada gambar hero, tidak ada `fetchpriority` yang salah, tidak ada angka performa yang dilaporkan. |

## Block 2: Purpose-Gate

| Item | Status | Bukti |
|---|---|---|
| R-01 glow default | PASS | Dua orb `blur-3xl` di hero dihapus. |
| R-04 ikon generik | PASS | `Sparkles`/`Bot` diganti `ClipboardCheck`; ikon Lucide dipakai sesuai materi (Dumbbell, Utensils, Users, LineChart). |
| R-06 mono/uppercase | PASS | `.eyebrow` tidak lagi uppercase + letter-spacing; mono hanya di ID gerakan, kode trainer, dan input OTP. |
| R-07 grid/blueprint | PASS | Tidak ada pola latar. |
| R-08 panah dekoratif | PASS | Panah hanya di satu CTA utama per layar dan tombol submit form auth. |
| R-09 pill di atas H1 | PASS | Pill + titik `AI FITNESS PLATFORM` dihapus; halaman auth memakai label teks kecil tanpa kapsul/titik. |
| R-10 glassmorphism | PASS | Hanya topbar yang memakai blur. |
| R-12/R-13 shadow/glow berlebih | PASS | Tidak ada glow pada kartu/tombol; shadow hanya pada dialog. |
| R-14 kartu fitur identik | PASS | Satu kartu unggulan (program AI) + daftar lima fitur pendukung. |
| R-19 animasi template | PASS | Tidak ada animasi masuk; MOTION 1 konsisten. |
| R-22 ilustrasi generik | PASS | Tidak ada ilustrasi stok. |

## Block 3: Liveliness

| Item | Status | Bukti |
|---|---|---|
| Dials eksplisit | PASS | ENERGY 2 / RHYTHM 3 / MOTION 1 (di atas). |
| Konsisten dengan dials | PASS | Landing memakai ritme berbeda (hero, unggulan berbingkai teal, grid fitur, daftar 4 langkah); dashboard mendahulukan "klien perlu perhatian". |
| Fokus per layar | PASS | Landing: H1 + satu CTA; dashboard: satu panel perhatian + satu CTA. |
| Whitespace struktural | PASS | Jarak antar seksi memakai skala token; empty state di dalam panel dipadatkan. |
| Satu aksen | PASS | Teal hanya untuk aksi utama dan status aktif. |
| Motif identitas | PASS | Angka metrik mono + ringkasan status teks (Sesuai target / Perlu ditinjau / Berisiko). |
| Design Read | PASS | Ditulis di atas. |

## Block 4: Craftsmanship & Quality Locks

| Item | Status | Bukti |
|---|---|---|
| C-1 default AI | PASS | Tidak ada sisa pola "AI default"; lihat R-01/R-09/R-14. |
| C-2 kontrol tanpa fungsi | PASS | Semua tombol punya aksi; `EmptyState` memakai `action` nyata. |
| C-3 seksi pengisi template | PASS | Seksi "cara kerja" jadi 4 langkah nyata (unduh, onboarding, program minggu 1, hubungkan trainer). |
| C-4 rusak di state/breakpoint | PASS | Diuji 320/390/768/1440; dark-only by design. |
| C-5 klaim karangan | PASS | Sama dengan R-38. |
| R-05 template AI | PASS | Ritme seksi tidak seragam; bukan Hero+kartu+3 langkah+logo bar. |
| R-11 semua pill | PASS | Skala radius 8/12/16 px; pill hanya untuk status. |
| R-15 CTA generik | PASS | CTA menyebut hasil ("Mulai dari aplikasi", "Daftar trainer", "Buka halaman klien"). |
| R-16 buzzword | PASS | Tidak ada "AI Powered/Seamless/Revolutionary". |
| R-20 terasa generik | PASS | Hierarki mengikuti pekerjaan trainer (klien mana yang perlu ditinjau). |
| R-21 dark dipaksa | PASS | Alasan tertulis di kepala `globals.css`. |
| R-29 palet > 3 warna | PASS | Netral + satu aksen teal; token `--ff-*` jadi satu sumber. |
| R-30 klon produk lain | PASS | Struktur mengikuti data FlowFits, bukan template dashboard SaaS. |
| R-31 alasan tak bisa ditulis | PASS | Setiap keputusan besar punya alasan satu baris (tema, radius, teal, mono). |

## Temuan audit 1-33: status

Semua 33 temuan dikerjakan: HIGH 1-12, MEDIUM 13-24, LOW 25-33. Perubahan utama:

- Landing: ditulis ulang (copy Indonesia, menu mobile `<details>`, unggulan vs pendukung, 4 langkah, mock berlabel contoh, orb dihapus, `overflow-x-hidden` dihapus, `scroll-mt` ditambahkan).
- Auth: copy Indonesia, label sentence case, field kode trainer menyatakan opsional + sumber kode, dialog legal memakai `Dialog` (fokus/Escape).
- Shell: Escape + kunci scroll + fokus masuk/kembali untuk drawer, `.nav-link.active` dapat penanda kiri + bobot, focus ring global.
- Dashboard: hierarki "perhatian dulu", label status Indonesia, error state punya aksi, `EmptyState` dengan `action`, ARIA progressbar.
- AI reviewer, analitik, progres klien, nutrisi, pengaturan, pengguna, katalog: copy Indonesia, `text-[10px]/[11px]` → `text-xs`, `text-zinc-500` → `text-zinc-400`, pill status tetap, label Title Case → sentence case, enum `DRAFT`/`PENDING` dipetakan ke "Draf"/"Menunggu".
- Token: `--radius-*`, `--color-*` dipetakan ke `--ff-*`; palet diselaraskan ke `#101213`/`#181B1D`/`#222628` bawaan `main`.

## Perbaikan saat verifikasi akhir

Ditemukan dan diperbaiki setelah gate pertama ditulis:

- Katalog latihan meluber 439 px di 320 dan 390 px karena grid kartu tanpa `grid-cols-1` (kolom implisit `auto` mengikuti judul `truncate`); ditambahkan `grid-cols-1` pada grid kartu, grid nutrisi, dan grid form reviewer.
- Empty state nutrisi, progres klien, dan riwayat program kini punya aksi nyata (R-27).
- Judul tab `client-progress` dan `settings` sebelumnya jatuh ke judul default; kini "Progres klien" dan "Pengaturan".
- Dialog undangan dibuka dari `?invite=1`, bukan hanya lewat klik kedua.
- Perbaikan build: `sonner`/`recharts` belum terpasang di `node_modules`; `npm install` mengembalikan dependensi yang sudah ada di `package.json` (tidak ada dependensi baru).

## Catatan dan risiko

- **Rate limit API produksi.** Dev server diarahkan ke `https://api.flowfits.web.id`. Setelah puluhan permintaan, API menjawab 429 "Terlalu banyak permintaan, coba lagi dalam 15 menit" dan halaman dashboard menampilkan state error. Ini perilaku backend, bukan UI, tetapi artinya trainer yang membuka banyak halaman dengan cepat bisa melihat "Halaman tidak dapat dimuat". Perlu dilonggarkan atau di-cache di sisi server.
- **Bahasa isi katalog latihan.** Nama gerakan, deskripsi, `bodyPart`, `equipment`, `level`, dan `exerciseType` berasal dari dataset berbahasa Inggris. Label UI sudah Indonesia; menerjemahkan dataset adalah pekerjaan data terpisah karena nilai filter harus sama dengan parameter API.
- **R-35 cakupan.** Rute `/users` diuji sebagai TRAINER dan dialihkan ke `/clients` (memang hanya untuk ADMIN), jadi halaman pengguna tidak diperiksa visual. Halaman detail klien tidak dibuka karena akun uji tidak punya klien.
- **R-40.** Lighthouse/LCP/INP tidak diukur; laporan ini tidak mengklaim angka performa.
- **Basis kode.** Audit pertama ditulis di atas `f9b051b`; `main` sudah memigrasikan markup ke `src/components/ui/*` (28 commit paralel). Seluruh 33 temuan diterapkan ulang di atas `b0a1a52`, bukan di-merge dari basis lama.
- **Drawer fokus.** Transisi drawer memakai `transition-transform`; di dev fokus kadang belum bisa dipindah pada frame pertama, jadi percobaan fokus diulang sekali (`dashboard-shell.jsx`). Sudah diverifikasi: fokus masuk ke nav dan kembali ke tombol saat ditutup.
