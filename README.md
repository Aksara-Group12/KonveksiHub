<div align="center">

# 🏭 KonveksiHub

**Sistem POS & Manajemen Pesanan untuk Usaha Konveksi Modern**

[![Next.js](https://img.shields.io/badge/Next.js-16.x-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-4CAF50?style=for-the-badge)](LICENSE)

</div>

---

## 🎯 Tentang Proyek Ini

**KonveksiHub** adalah aplikasi **Point of Sale (POS) & Manajemen Pesanan** yang dirancang khusus untuk membantu operasional usaha konveksi (seperti **CV. Aksara Inovatif**) dalam mengelola siklus pesanan dari penerimaan hingga pelunasan.

Aplikasi ini mencatat data pelanggan beserta spesifikasi pesanan custom (lanyard, kaos, seragam, dll.), memantau tahap produksi, mengelola pembayaran bertahap (DP, Cicilan, Pelunasan), serta mencetak **kwitansi resmi** siap print dengan kop perusahaan dan **generator terbilang rupiah otomatis**.

---

## ✨ Fitur Utama

| Fitur | Deskripsi |
|---------|-------------|
| 📊 **Dashboard Overview** | Kartu ringkasan metrik (total omset, terbayar, sisa piutang, omset hari ini) + tabel order dengan filter tanggal. |
| 📦 **Manajemen Pesanan** | Tambah order baru dengan opsi DP awal, ubah status produksi (`PENDING` → `PRODUCTION` → `READY` → `COMPLETED` / `CANCELLED`). |
| 🧑‍🤝‍🧑 **Manajemen Pelanggan** | CRUD data pelanggan lengkap dengan jumlah order terkait. |
| 💸 **Pembayaran Bertahap** | Catat DP, Cicilan, atau Pelunasan. Sisa tagihan & status order diperbarui otomatis. |
| 🧾 **Kwitansi Cetak Resmi** | Halaman `/receipts/[id]` dengan auto-print, ekspor PNG, kop CV, nominal angka, dan **kalimat terbilang rupiah otomatis**. |
| 📱 **Fully Responsive** | Tampilan menyesuaikan desktop, tablet, dan mobile untuk akses fleksibel di lapangan. |

---

## 🛠️ Tech Stack

### Frontend
| Komponen | Teknologi |
| :--- | :--- |
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router) |
| **Core UI** | [React 19](https://react.dev/) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) |
| **Styling** | [Tailwind CSS 4](https://tailwindcss.com/) |
| **Charts** | [Recharts](https://recharts.org/) |
| **Icons** | [Lucide React](https://lucide.dev/) |

### Backend & Database
| Komponen | Teknologi |
| :--- | :--- |
| **ORM** | [Prisma 7](https://www.prisma.io/) (dengan `@prisma/adapter-pg`) |
| **Database** | [PostgreSQL 17](https://www.postgresql.org/) — lokal atau [Neon](https://neon.tech/) (gratis) |
| **Hosting** | [Vercel](https://vercel.com/) (paket Hobby, gratis) |

---

## 📂 Struktur Proyek

```text
KonveksiHub/
├── app/                        # Next.js App Router
│   ├── api/                    # Endpoint API (customers, orders, payments, receipts, summary, chart)
│   ├── receipts/[id]/          # Halaman cetak kwitansi (auto-print)
│   ├── page.tsx                # Dashboard utama
│   └── layout.tsx              # Root layout
├── components/                 # Komponen UI (modal order/pembayaran, chart, kartu ringkasan, dll)
├── lib/                        # Prisma client, konfigurasi perusahaan, terbilang rupiah, util
├── prisma/                     # Skema database, migrasi, seed
├── docs/                       # Dokumentasi (deploy, setup DB, analisis proyek)
├── vercel.json                 # Konfigurasi deploy Vercel (region Singapore)
└── package.json                # Dependensi & skrip npm
