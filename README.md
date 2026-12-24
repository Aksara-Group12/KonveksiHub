# 💰 POS & Manajemen Pesanan Konveksi

> [!IMPORTANT]
> ### ⚠️ PENGINGAT PENTING DEPLOYMENT
> Proyek ini terhubung langsung ke Vercel Production melalui repository GitHub resmi: **[`Firzyafriyan/Data_Viz`](https://github.com/Firzyafriyan/Data_Viz)**.
> **Setiap kali melakukan commit & push untuk deploy, WAJIB menggunakan akun:**
> - **GitHub Username:** `Firzyafriyan`
> - **Git Email:** `124945253+Firzyafriyan@users.noreply.github.com`
> - **Remote URL:** `https://github.com/Firzyafriyan/Data_Viz.git`
>
> *Perintah set konfigurasi lokal:*
> ```bash
> git config user.name "Firzyafriyan"
> git config user.email "124945253+Firzyafriyan@users.noreply.github.com"
> git remote set-url origin https://github.com/Firzyafriyan/Data_Viz.git
> ```
> *Jangan push menggunakan akun lain (seperti Faraysz) agar deploy Vercel dan riwayat commit tetap sinkron!*

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?style=for-the-badge&logo=prisma)

**Sistem POS (Point of Sale) & Manajemen Pesanan untuk usaha konveksi — mencatat pesanan, pembayaran (DP / Cicilan / Pelunasan), memantau status produksi, dan mencetak kwitansi resmi otomatis.**

[📄 Panduan Deploy](docs/deploy-vercel-neon.md) · [Repo GitHub](https://github.com/Firzyafriyan/Data_Viz)

</div>

---

## 📖 Tentang Project

Aplikasi ini membantu operasional usaha konveksi (**CV. Aksara Inovatif**) mengelola siklus pesanan dari penerimaan sampai pelunasan:

- Mencatat data pelanggan beserta spesifikasi pesanan custom (lanyard, kaos, seragam, dll).
- Memantau tahap produksi: `PENDING` → `PRODUCTION` → `READY` → `COMPLETED` (atau `CANCELLED`).
- Mengelola pembayaran bertahap (DP, Cicilan, Pelunasan) dan menghitung sisa tagihan otomatis.
- Menampilkan ringkasan finansial real-time: total omset, yang sudah terbayar, sisa piutang, omset hari ini.
- Mencetak **kwitansi resmi** siap print dengan kop CV, nominal angka, **kalimat terbilang rupiah otomatis**, dan tanda tangan.

> Catatan: repo ini awalnya bernama `finance-dashboard` dan telah dimigrasikan menjadi sistem POS konveksi. Dokumentasi detailnya ada di [`docs/analisis-proyek.md`](docs/analisis-proyek.md).

## ✨ Fitur Utama

- **Dashboard Overview** — kartu ringkasan metrik + tabel order dengan filter tanggal.
- **Manajemen Pesanan** — tambah order baru (dengan opsi DP awal), ubah status produksi.
- **Manajemen Pelanggan** — CRUD pelanggan dengan jumlah order terkait.
- **Pembayaran** — catat DP/Cicilan/Pelunasan; sisa tagihan & status order diperbarui otomatis.
- **Kwitansi Cetak** — halaman `/receipts/[id]` auto-print, ekspor PNG, generator terbilang rupiah.
- **Responsive** — tampilan menyesuaikan desktop/tablet/mobile.

## 🛠️ Tech Stack

### Frontend
- **Framework:** [Next.js 16](https://nextjs.org/) (App Router) + [React 19](https://react.dev/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS 4](https://tailwindcss.com/)
- **Charts:** [Recharts](https://recharts.org/)
- **Icons:** [Lucide React](https://lucide.dev/)

### Backend & Database
- **ORM:** [Prisma 7](https://www.prisma.io/) (dengan `@prisma/adapter-pg`)
- **Database:** [PostgreSQL 17](https://www.postgresql.org/) — lokal atau [Neon](https://neon.com) (gratis)
- **Hosting:** [Vercel](https://vercel.com/) (paket Hobby, gratis)

## 🚀 Menjalankan di Lokal

### Prasyarat
- [Node.js](https://nodejs.org/) versi 18+
- [PostgreSQL](https://www.postgresql.org/) berjalan (lokal) atau akun [Neon](https://neon.com)

### Langkah

1. **Clone & install**
   ```powershell
   git clone https://github.com/Firzyafriyan/Data_Viz.git
   cd Data_Viz
   npm install
   ```

2. **Siapkan database** — buat file `.env` di root, isi dengan salah satu:
   ```env
   # PostgreSQL lokal (lihat docs/setup-db.md)
   DATABASE_URL="postgresql://postgres:<password>@localhost:5432/finance_db"
   ```
   `DIRECT_URL` bersifat opsional di lokal; jika tidak diisi, migrasi otomatis memakai `DATABASE_URL`. Panduan lengkap (struktur tabel, Prisma Studio, seeding) ada di [`docs/setup-db.md`](docs/setup-db.md).

3. **Jalankan migrasi + seeding (sekali saja)**
   ```powershell
   npx prisma migrate deploy
   npm run db:seed
   ```

4. **Jalankan server dev**
   ```powershell
   npm run dev
   ```
   Buka <http://localhost:3000>.

## 🌐 Deploy Gratis (Vercel + Neon)

Panduan langkah-demi-langkah untuk pemula ada di **[`docs/deploy-vercel-neon.md`](docs/deploy-vercel-neon.md)**. Ringkasnya:

1. Buat project **Neon Free** → salin 2 connection string (Pooled & Direct).
2. Push kode ke **GitHub**.
3. Import ke **Vercel**, set environment variable `DATABASE_URL` (Pooled) dan `DIRECT_URL` (Direct), lalu Deploy.
4. Migrasi database berjalan otomatis saat build.

## 📂 Struktur Proyek

```
finance-dashboard/
├── app/                        # Next.js App Router
│   ├── api/                    # Endpoint API (customers, orders, payments, receipts, summary, chart)
│   ├── receipts/[id]/          # Halaman cetak kwitansi (auto-print)
│   ├── page.tsx                # Dashboard utama
│   └── layout.tsx              # Root layout
├── components/                 # Komponen UI (modal order/pembayaran, chart, kartu ringkasan, dll)
├── lib/                        # Prisma client, konfigurasi perusahaan, terbilang rupiah, util
├── prisma/                     # Skema database, migrasi, seed
├── docs/                       # Dokumentasi (deploy, setup DB, analisis proyek)
└── vercel.json                 # Konfigurasi deploy Vercel (region Singapore)
```

## 📄 Dokumentasi

- [`docs/deploy-vercel-neon.md`](docs/deploy-vercel-neon.md) — panduan deploy gratis step-by-step.
- [`docs/setup-db.md`](docs/setup-db.md) — pengoperasian database (Prisma Studio, seeding, pgAdmin, query SQL).
- [`docs/analisis-proyek.md`](docs/analisis-proyek.md) — analisis arsitektur & alur operasional sistem.
