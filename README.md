# 💻 FlowFits Web — Personal Trainer Dashboard

<div align="center">

**Web Dashboard untuk Personal Trainer (PT) dalam Ekosistem FlowFits**  
*Membantu pelatih memantau puluhan klien secara efisien, meninjau saran AI, dan menyesuaikan program kebugaran.*

[![Next.js](https://img.shields.io/badge/Next.js-14%2B-black.svg?style=flat&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-18%2B-61DAFB.svg?style=flat&logo=react)](https://react.dev)
[![Supabase Auth](https://img.shields.io/badge/Auth-Supabase%20RLS-3ECF8E.svg?style=flat&logo=supabase)](https://supabase.com)
[![Architecture](https://img.shields.io/badge/Architecture-App%20Router%20%2B%20Feature--First-blue.svg)]()
[![License](https://img.shields.io/badge/License-Private-red.svg)]()

</div>

---

## 📌 Tentang FlowFits Web Dashboard

**FlowFits Web** dirancang khusus untuk memenuhi kebutuhan **Personal Trainer (Persona: Coach Alex, 28 thn)** yang mengelola lebih dari 20 klien aktif secara hibrida (tatap muka & online).

### Masalah yang Diselesaikan:
- **Client Monitoring Terpusat**: Menggantikan pencatatan manual via WhatsApp & Excel dengan dasbor analitik real-time.
- **AI Weekly Plan Reviewer**: Memangkas waktu berjam-jam setiap akhir pekan dengan bantuan draf evaluasi otomatis dari Gemini API.
- **Manual Intervention & Control Penuh**: Memberikan kendali penuh kepada pelatih untuk menyetujui langsung (*Approve & Send*) atau mengubah porsi/beban latihan (*Manual Override*) sebelum dikirim ke klien.

---

## 🏗️ Arsitektur & Struktur Direktori

Aplikasi dibangun menggunakan **Next.js App Router** dengan pemisahan Server dan Client Components serta arsitektur **Feature-First**:

```text
web-fe/
├── app/                 # Next.js App Router (Halaman & Layout)
│   ├── (auth)/          # Rute login / autentikasi pelatih
│   ├── dashboard/       # Halaman utama Client Overview
│   ├── client/[id]/     # Halaman detail & grafik analitik klien
│   ├── layout.js        # Root layout dengan provider & tema
│   └── page.js          # Landing redirect ke login/dashboard
├── components/          # Komponen UI bersama (Button, Table, Card, Modal)
├── features/            # Modul fitur terisolasi (Logika, State, UI)
│   ├── auth/            # Autentikasi Supabase & session guard
│   ├── clients/         # Client list, filtering, indikator kepatuhan
│   ├── analytics/       # Visualisasi grafik berat badan & log langkah
│   └── ai-reviewer/     # Reviewer saran Gemini & form manual override
├── services/            # Client HTTP fetch / Server Actions ke API Express.js
├── public/              # Aset statis & logo
├── package.json
└── README.md
```

---

## ⚡ Fitur Utama

### 1. Autentikasi & Isolasi Sesi Pelatih
- Login aman untuk Personal Trainer via **Supabase Auth**.
- **Row Level Security (RLS)** memastikan pelatih hanya dapat melihat dan mengelola klien binaan masing-masing.
- Redirect otomatis ke `/dashboard` saat token JWT aktif di *local storage*.

### 2. Client Overview Dashboard
- Menampilkan seluruh klien aktif binaan PT dalam format Grid / Table.
- **Indikator Kepatuhan Warna**:
  - 🟢 **Hijau (On Track)**: Kepatuhan checklist log $\ge 80\%$.
  - 🟡 **Kuning (Plateau)**: Mengalami stagnasi atau kepatuhan $50-79\%$.
  - 🔴 **Merah (Need Attention)**: Kepatuhan $< 50\%$ atau tidak ada log $>3$ hari.
- Fungsionalitas sortir cepat untuk memprioritaskan klien yang paling berisiko.

### 3. Client Detail & Visualisasi Analitik (`/client/[id]`)
- **Grafik Fluktuasi Berat Badan**: Line chart membandingkan tren berat badan 7-30 hari terhadap target batas waktu.
- **Grafik Kepatuhan Aktivitas**: Bar chart menampilkan target langkah (*steps*) dan tingkat penyelesaian checklist latihan harian.

### 4. AI Suggestion Reviewer & Branching Decision
- Menampilkan draf rekomendasi mingguan dari Gemini API (Pesan Motivasi/Evaluasi + Target Kalori/Latihan Baru).
- **Alur Keputusan (Branching)**:
  - **Jalur A (Approve & Send)**: PT menyetujui penuh draf AI $\rightarrow$ langsung dikirimkan ke aplikasi mobile klien.
  - **Jalur B (Manual Override)**: Form interaktif untuk mengubah rekomendasi beban/gerakan jika klien mengalami cedera atau kondisi khusus, lalu disimpan dan dikirim.
- **Push Notification Trigger**: Notifikasi langsung dikirim ke smartphone klien via Firebase Cloud Messaging.

---

## 🚀 Memulai (Getting Started)

### Prasyarat
- Node.js `v18.x` atau lebih baru
- NPM / Yarn / PNPM

### Instalasi & Menjalankan

```bash
# 1. Masuk ke direktori web-fe
cd web-fe

# 2. Pasang dependencies
npm install

# 3. Jalankan development server
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser untuk melihat antarmuka dashboard.

### Environment Variables (`.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SUPABASE_URL=https://<project-id>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

---

## 👥 Tim Pengembang

Proyek ini dikembangkan oleh Tim Pengembang **FlowFits** (Frontend Web & Dashboard).
