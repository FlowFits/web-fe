# FlowFits Web — Personal Trainer Dashboard

**Web dashboard untuk Personal Trainer (PT) dalam ekosistem FlowFits.**

FlowFits membantu Personal Trainer memantau perkembangan klien, melihat informasi kesehatan, meninjau rekomendasi program mingguan, dan mengelola akun melalui satu dashboard.

---

## 1. About FlowFits

FlowFits merupakan *Personalized Health & Workout Planner* yang dirancang untuk membantu pengguna mengelola aktivitas kebugaran bersama Personal Trainer.

Aplikasi Web FlowFits berfokus pada kebutuhan Personal Trainer dalam memantau klien dan mengelola program latihan secara lebih terstruktur.

### Tujuan Pengembangan

- **Client Monitoring:** Menampilkan informasi klien dan perkembangan aktivitasnya.
- **Progress Tracking:** Membantu pelatih memantau riwayat berat badan dan jumlah langkah klien.
- **AI Plan Reviewer:** Menyediakan fitur untuk meninjau dan memberikan persetujuan atau perubahan pada weekly plan.
- **Profile Management:** Memungkinkan pelatih memperbarui informasi profil dan mengelola sesi akun.

---

## 2. Technology Stack

| Technology | Usage |
|---|---|
| Next.js 16 | Web framework dan App Router |
| React 19 | UI development |
| JavaScript (JSX) | Application development |
| Tailwind CSS 4 | Styling dan responsive layout |
| Lucide React | Interface icons |
| Express.js API | Backend communication |
| JWT | API authentication |
| HTTP-only Cookie | Server-side session access |

---

## 3. Main Features

### 3.1 Authentication

Fitur autentikasi digunakan untuk mengelola akses pengguna ke dashboard FlowFits.

Fitur yang tersedia:
- Login menggunakan email dan password.
- Register akun.
- Menyimpan token autentikasi pada browser.
- Menyinkronkan sesi dengan HTTP-only cookie.
- Logout dan penghapusan sesi.

### 3.2 Client Overview Dashboard

Dashboard menyediakan ringkasan informasi klien dan weekly plan yang dikelola oleh Personal Trainer.

Fitur yang tersedia:
- Menampilkan daftar klien.
- Menampilkan ringkasan informasi klien.
- Menampilkan weekly plan.
- Menyediakan ringkasan aktivitas pada dashboard.

### 3.3 Client Management

Halaman Clients digunakan untuk melihat daftar klien dan membuka informasi setiap klien.

Halaman detail klien menampilkan:
- Informasi akun klien.
- Health profile.
- Ringkasan statistik aktivitas.
- Riwayat weekly plan.

### 3.4 Client Progress

Fitur Client Progress digunakan untuk memantau perkembangan klien berdasarkan data yang tercatat.

Informasi yang ditampilkan:
- Berat badan terakhir yang tercatat.
- Total langkah.
- Rata-rata langkah harian.
- Jumlah hari dengan catatan aktivitas.
- Grafik riwayat berat badan.
- Grafik jumlah langkah harian.
- Tabel riwayat berdasarkan tanggal.

Data progress diambil dari backend dengan rentang waktu 30 hari.

### 3.5 AI Plan Reviewer

AI Plan Reviewer memungkinkan Personal Trainer meninjau weekly plan sebelum digunakan oleh klien.

Fitur yang tersedia:

**Approve Plan**
- Menyetujui weekly plan dengan status DRAFT.
- Mengirimkan perubahan status melalui backend.

**Manual Override**
- Memperbarui pesan evaluasi.
- Memperbarui data rekomendasi melalui input JSON.
- Menyimpan perubahan weekly plan melalui backend.

### 3.6 Settings & Profile

Halaman Settings digunakan untuk mengelola informasi akun Personal Trainer.

Fitur yang tersedia:
- Memperbarui nama lengkap.
- Memperbarui avatar URL.
- Melihat email akun.
- Melihat role akun.
- Logout dari aplikasi.

---

## 4. Application Routes

| Route | Description |
|---|---|
| `/` | Landing page |
| `/login` | Login |
| `/register` | Registration |
| `/dashboard` | Client overview dashboard |
| `/clients` | Client list |
| `/clients/[id]` | Client detail |
| `/users` | User management |
| `/client-progress` | Client progress monitoring |
| `/ai-plan-reviewer` | Weekly plan review |
| `/settings` | Profile and account settings |
| `/analytics` | Analytics page |

---

## 5. Project Structure

Project menggunakan Next.js App Router dengan pemisahan Server Components dan Client Components.

```text
web-fe/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (dashboard)/
│   │   │   ├── ai-plan-reviewer/
│   │   │   ├── clients/
│   │   │   │   └── [id]/
│   │   │   ├── client-progress/
│   │   │   ├── dashboard/
│   │   │   ├── settings/
│   │   │   └── users/
│   │   └── api/
│   │       └── session/
│   ├── components/
│   ├── features/
│   └── lib/
│       ├── api.js
│       └── server-api.js
├── public/
├── package.json
└── README.md
```

### Architecture

**Server Components**
- Mengambil data langsung dari backend.
- Menangani proses pengambilan data halaman.
- Mengurangi kebutuhan pengambilan data melalui client-side effects.

**Client Components**
- Menangani interaksi pengguna.
- Mengelola input dan form.
- Menangani perubahan state pada interface.

**Server Actions**
- Menangani proses approve dan override weekly plan.
- Menghubungkan interaksi form dengan backend.
- Memperbarui data halaman setelah aksi berhasil.

---

## 6. Getting Started

### Prerequisites

- Node.js yang kompatibel dengan Next.js 16.
- NPM.
- Backend FlowFits yang sudah berjalan.

### Installation

Clone repository:

```bash
git clone <repository-url>
```

Masuk ke direktori project:

```bash
cd web-fe
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Buat file `.env.local` pada root project:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
API_URL=http://localhost:5000/api/v1
```

Kedua environment variable digunakan untuk mengatur alamat backend:
- `NEXT_PUBLIC_API_URL` digunakan oleh API client pada browser.
- `API_URL` digunakan oleh server-side API client.

Sesuaikan alamat tersebut dengan konfigurasi backend yang digunakan.

### Run Development Server

```bash
npm run dev
```

Buka aplikasi melalui:

```text
http://localhost:3000
```

### Production Build

Untuk membuat production build:

```bash
npm run build
```

Untuk menjalankan production server:

```bash
npm run start
```

---

## 7. Screenshots

### 1. Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### 2. Clients
![Clients](docs/screenshots/clients.png)

### 3. Client Detail
![Client Detail](docs/screenshots/client-detail.png)

### 4. Client Progress
![Client Progress](docs/screenshots/client-progress.png)

### 5. AI Plan Reviewer
![AI Plan Reviewer](docs/screenshots/ai-plan-reviewer.png)

### 6. Settings
![Settings](docs/screenshots/settings.png)

---

## 8. Development Team

FlowFits dikembangkan sebagai proyek kolaboratif dengan pembagian tugas pada pengembangan frontend web, mobile application, backend, dan integrasi sistem.

**Project:** FlowFits — Personalized Health & Workout Planner

**Platform:** Web Application

**Frontend:** Web Dashboard for Personal Trainers