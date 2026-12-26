# FlowFits Web — Personal Trainer Dashboard

<div align="center">

**Web Dashboard untuk Personal Trainer (PT) dalam Ekosistem FlowFits**  
*Membantu pelatih memantau klien binaan, meninjau rencana latihan & nutrisi AI, dan mengelola progres harian.*

[![Next.js](https://img.shields.io/badge/Next.js-16-black.svg?style=flat&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB.svg?style=flat&logo=react)](https://react.dev)
[![Express API](https://img.shields.io/badge/Backend-Express.js%20%2B%20JWT-12E6DF.svg)]()
[![MySQL/MariaDB](https://img.shields.io/badge/Database-MySQL%20%2F%20MariaDB-4479A1.svg)]()

</div>

---

## Tentang FlowFits Web Dashboard

**FlowFits Web** adalah portal Personal Trainer (PT) berbasis **Next.js App Router + React Server Components (RSC)** yang terhubung langsung ke REST API Express.js (`web-be`) dengan autentikasi **JWT** (cookie HTTP-only `/api/session` + Bearer token).

### Fitur Utama
- **Role-based Landing & Auth**: Landing page FlowFits (`/`), login (`/login`), registrasi trainer (`/register`), lupa password via email OTP (`/forgot-password`), dan panduan klien mobile (`/get-started`).
- **Client Overview Dashboard (`/dashboard`)**: Ringkasan jumlah klien aktif, tingkat kepatuhan latihan/makan, dan daftar klien prioritas.
- **Manajemen Klien & Undangan (`/clients`, `/clients/[id]`)**: Daftar klien binaan, pencarian klien (`?q=`), kirim kode undangan trainer, dan detail profil kesehatan + progres klien.
- **Manajemen User (`/users`)**: Admin dapat mencari, memfilter per role, membuat, mengubah (nama/email/role/password), dan menghapus akun pengguna.
- **Katalog Makanan (`/food-library`)**: Pencarian & filter katalog makanan (`?q=&menuType=`), plus CRUD makanan untuk admin (ID otomatis `IDN-xxxx`/`MNU-xxxx`).
- **Manajemen Weekly Plans (`/weekly-plans`)**: Admin/trainer melihat semua rencana mingguan, membuat plan untuk klien, mengelola workout & meal item, approve, override, publish, lock, dan melihat versi.
- **Manajemen Weekly Reports (`/weekly-reports`)**: Daftar laporan mingguan semua klien, generate/refresh dari plan published, edit evaluasi AI/status provisional, dan hapus laporan.
- **Nutrition & Macros (`/nutrition-plans`)**: Pantau target vs realisasi kalori & makro (protein, karbohidrat, lemak) serta custom meal harian klien.
- **Client Progress (`/client-progress`) & Analytics (`/analytics`)**: Grafik tren berat badan, langkah harian, dan laporan kepatuhan mingguan.
- **Workout Library (`/workout-library`)**: Katalog latihan dari `GET /api/v1/exercises` dengan filter nama, bagian tubuh, alat, dan tingkat kesulitan, plus CRUD latihan untuk admin.
- **AI Plan Reviewer (`/ai-plan-reviewer`)**: Generate plan mingguan berbasis AI, review draft, approve, override manual, publish, lock, serta riwayat versi dan laporan mingguan.
- **Settings & Profile (`/settings`)**: Pembaruan nama lengkap, upload/hapus foto profil (avatar) ke Cloudinary untuk trainer/admin, dan manajemen sesi akun.
- **Topbar Search & Live Notifications**: Pencarian cepat klien dan popover notifikasi untuk plan yang menunggu review serta undangan klien yang masih pending.

---

## Arsitektur & Struktur Direktori

```text
web-fe/
├── src/
│   ├── app/
│   │   ├── page.jsx                      # Landing page
│   │   ├── get-started/page.jsx          # Panduan mulai klien mobile
│   │   ├── api/session/route.js          # Bridge cookie session JWT
│   │   ├── (auth)/                       # Login, Register Trainer, Forgot Password (OTP)
│   │   └── (dashboard)/                  # Portal PT: dashboard, clients, users, food-library,
│   │                                     # weekly-plans, weekly-reports, nutrition-plans,
│   │                                     # client-progress, analytics, workout-library,
│   │                                     # ai-plan-reviewer, settings
│   ├── components/                       # Dashboard shell, sidebar, topbar, table, dialog, empty state
│   ├── features/                         # Modul analytics & users
│   └── lib/
│       ├── api.js                        # Client-side API helper & session state
│       └── server-api.js                 # Server-only fetch wrapper ke Express API
├── .env.example
├── next.config.js
└── package.json
```

---

## Strategi Render per Halaman

| Route | Tipe Render (`next build`) | Alasan |
|---|---|---|
| `/` | Static (SSG) | Halaman landing marketing tidak bergantung pada sesi user. |
| `/get-started`, `/login`, `/register`, `/forgot-password` | Static (SSG) | Halaman publik/form auth; interaksi dilakukan di Client Component saat submit. |
| `/dashboard` | Dynamic (SSR) | Memuat data klien & statistik real-time per trainer terautentikasi. |
| `/clients`, `/clients/[id]` | Dynamic (SSR) | Data binaan per trainer, mendukung query pencarian `?q=` dan detail dinamis `[id]`. |
| `/users` | Dynamic (SSR) | Data user selalu fresh sesuai sesi admin/trainer. |
| `/food-library` | Dynamic (SSR) | Katalog makanan real-time dengan pencarian, filter `menuType`, dan CRUD admin. |
| `/weekly-plans` | Dynamic (SSR) | Daftar plan dinamis per klien/trainer beserta item workout & meal. |
| `/weekly-reports` | Dynamic (SSR) | Laporan kepatuhan mingguan dihitung dari log terbaru dan dapat diedit admin/trainer. |
| `/nutrition-plans` | Dynamic (SSR) | Target & konsumsi makro harian klien berubah setiap hari. |
| `/client-progress`, `/analytics` | Dynamic (SSR) | Metrik progres, berat badan, dan kepatuhan dihitung real-time dari backend. |
| `/workout-library` | Dynamic (SSR) | Pencarian & filter katalog latihan via query string (`?q=&bodyPart=&equipment=&level=`), plus CRUD admin. |
| `/ai-plan-reviewer` | Dynamic (SSR) | Menampilkan status draft/publish/lock plan mingguan, versi, dan laporan terbaru. |
| `/settings` | Dynamic (SSR) | Pengaturan profil akun trainer yang sedang login. |

---

## Endpoint Backend yang Digunakan (`web-be`)

- **Auth:** `POST /auth/login`, `POST /auth/register`, `POST /auth/logout`, `POST /auth/otp/send`, `POST /auth/reset-password`, `GET /auth/me`
- **Users & Clients:** `GET/POST/PUT/DELETE /users` (`GET /users?q=&role=&limit=&offset=`), `POST/DELETE /users/:id/avatar` (multipart field `avatar`, maks 2MB, JPEG/PNG/WebP), `GET /trainer/clients`, `GET/POST /trainer/invites`
- **Health & Progress:** `GET /health-profile`, `GET /daily-logs`, `GET /clients/:clientId/stats`, `GET /today`
- **Weekly Reports:** `GET /weekly-reports`, `POST /weekly-reports/generate`, `GET/PATCH/DELETE /weekly-reports/:id`
- **Plans & AI Reviewer:** `GET/POST /weekly-plans`, `GET/DELETE /weekly-plans/:id`, `PATCH /weekly-plans/:id/approve`, `PUT /weekly-plans/:id/override`, `POST /weekly-plans/:id/publish`, `POST /weekly-plans/:id/lock`, `GET /weekly-plans/:id/versions`, `GET /weekly-plans/:id/reports`, `POST /ai/weekly-plans/generate`
- **Workout & Meal Items:** `GET/POST/PUT/DELETE /workout-plans`, `/workout-plans/:id/items`, `/workout-items`, `/meal-plans`, `/meal-plans/:id/items`, `/meal-items`
- **Catalog & Custom Meals:** `GET /foods`, `POST/PUT/DELETE /foods(/:foodId)`, `GET /exercises`, `POST/PUT/DELETE /exercises(/:exerciseId)`, `GET/POST/DELETE /custom-meals`

---

## Cara Menjalankan dari Nol

### Prasyarat
- Node.js `v20+`
- Backend `web-be` berjalan (online `https://api.flowfits.web.id/api/v1`, atau lokal `http://127.0.0.1:5000/api/v1`)

### Langkah
```bash
# 1. Masuk ke direktori web-fe
cd web-fe

# 2. Salin environment variable
cp .env.example .env
# Pastikan API_URL=https://api.flowfits.web.id/api/v1 dan NEXT_PUBLIC_API_URL=https://api.flowfits.web.id/api/v1

# 3. Install dependencies
npm install

# 4. Jalankan mode development
npm run dev

# 5. Verifikasi production build & lint
npm run lint
npm run build
```

Akun demo trainer (setelah menjalankan `npm run seed` di `web-be`):
- **Email:** `trainer@flowfits.test`
- **Password:** `password123`


---

## Pembagian Tugas & Fitur per Branch (`web-fe`)

| Anggota | Branch | Fitur & Tanggung Jawab di `web-fe` |
|---|---|---|
| **Naufal Rakha Putra** | `dev-naufal` | Wiring seluruh halaman ke Express API + JWT session bridge (`/api/session`), integrasi dashboard TL-2, role-based landing page FlowFits, alur reset password via email OTP, implementasi **Analytics** (`/analytics`) & **Workout Library** (`/workout-library`), **Topbar Search** (`/clients?q=`) & **Live Notification Popover**, modal Ketentuan/Privasi, CI build pipeline |
| **Nada (`Nadaarina`)** | `dev-nada` | Pembuatan landing page awal, layout dashboard responsif (360px/768px/1280px), komponen UI reusable & empty state, penyelesaian halaman **Dashboard TL-2** (overview, clients, detail klien, progress, settings, UI AI Plan Reviewer), dan penyempurnaan tampilan frontend |
| **Andra (`ShiKuro01`)** | `dev-andra` | Peningkatan UI & form autentikasi, halaman **Lupa Password (OTP)**, pengelolaan **Nutrition & Custom Meals**, serta fitur lanjutan **AI Plan Reviewer** (generate plan baru, publish, lock, versi plan, weekly report) |
| **Rayya (`tzrayya`)** | `dev-rayya` | Inisialisasi boilerplate **Next.js App Router**, penyusunan struktur folder awal, dan konversi boilerplate ke JavaScript |
