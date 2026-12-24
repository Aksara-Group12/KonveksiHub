# 🚀 Panduan Deploy Gratis: Vercel + Neon (untuk Pemula)

Panduan ini mengajak kamu, langkah demi langkah (tanpa asumsi tahu apa pun), memasang aplikasi **POS Konveksi CV. Aksara Inovatif** ini secara online dengan biaya **Rp 0**:

- **Aplikasi (frontend + API):** [Vercel](https://vercel.com/) — paket **Hobby (gratis)**.
- **Database PostgreSQL:** [Neon](https://neon.com) — paket **Free (gratis)**, tanpa kartu kredit.

> ⚠️ **PENTING: Akun GitHub Deploy:** Repository resmi yang terhubung ke Vercel production adalah **`Firzyafriyan/Data_Viz`** (`https://github.com/Firzyafriyan/Data_Viz.git`). Pastikan akun git yang digunakan untuk commit dan push adalah **`Firzyafriyan`**.

> ⚠️ **Catatan penting tentang Vercel Hobby:** paket gratis ini **hanya untuk proyek non-komersial** (pribadi / belajar / portofolio). Karena aplikasi ini dipakai untuk operasional usaha nyata (CV), sesuai ketentuan fair-use Vercel sebaiknya kamu paham risikonya. Alternatif gratis yang boleh dipakai untuk keperluan usaha ada di catatan di bagian paling bawah.

---

## 🧾 Prasyarat (cek dulu sebelum mulai)

Pastikan kamu sudah punya/have:

1. **Node.js versi 18+** dan **npm**. Cek di terminal:
   ```powershell
   node -v
   npm -v
   ```
2. **Akun GitHub** (untuk menyimpan kode).
3. **Kode proyek ini sudah bisa jalan lokal** (`npm run dev` sukses) sebelum deploy.
4. Akun **Neon** dan **Vercel** akan dibuat di langkah berikut (belum perlu sekarang).

> Semua langkah di bawah bisa dikerjakan lewat browser. Tidak ada yang perlu diinstal selain yang sudah ada di prasyarat.

---

## 📌 Bagian A — Buat Database di Neon (Gratis)

**Tujuan:** mendapatkan database PostgreSQL online + 2 *connection string* (yang akan disalin ke Vercel nanti).

1. Buka **<https://neon.com>** → klik **Sign up** → daftar pakai **Google / GitHub / email**. Verifikasi email jika diminta.
2. Setelah masuk ke Dashboard, klik tombol **Create project**.
3. Isi form pembuatan project:
   - **Name:** bebas, contoh `aksara-pos`.
   - **Postgres Version:** pilih yang terbaru (mis. **17**).
   - **Region:** pilih **Singapore (ap-southeast-1)** — paling dekat dari Indonesia, latency terendah.
4. Klik **Create project**. Tunggu ±30 detik sampai selesai. Neon otomatis membuat database dengan nama `neondb`.
5. Sekarang cari **Connection Details** (biasanya langsung muncul setelah project jadi, atau buka tab **Dashboard** / **Connect**).
   Di situ ada **dua** connection string yang berbeda host:
   - **Pooled** — namanya host diakhiri `-pooler`, contoh:
     `postgresql://neondb_owner:xxxx@ep-merry-rain-123456-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`
     → **untuk aplikasi berjalan (runtime).**
   - **Direct** — host **tanpa** `-pooler`, contoh:
     `postgresql://neondb_owner:xxxx@ep-merry-rain-123456.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`
     → **untuk menjalankan migrasi database.**
6. Klik **Reveal password** pada masing-masing, lalu **salin kedua string** itu dan simpan sementara di catatan (jangan sampai dibagikan).

> 💡 Jika di belakang string sudah ada `?sslmode=require`, biarkan apa adanya. Jika tidak ada, tambahkan `?sslmode=require` di akhir.

---

## 📌 Bagian B — Upload Kode ke GitHub

**Tujuan:** supaya Vercel bisa mengambil kode kamu dari GitHub.

Buka **terminal/PowerShell** di folder proyek (`D:\Projects\Codings\finance-dashboard`), lalu jalankan perintah berikut **satu per satu**:

```powershell
git add .
git commit -m "Persiapan deploy ke Vercel + Neon"
git branch -M main
git push -u origin main
```

> Catatan: nama repo remote kamu adalah `Data_Viz` (`https://github.com/Firzyafriyan/Data_Viz.git`). Pastikan akun GitHub yang digunakan adalah **Firzyafriyan**. Pastikan `git push` tidak error. Jika diminta login, ikuti petunjuk GitHub (bisa pakai GitHub Desktop / token / SSH).

---

## 📌 Bagian C — Deploy ke Vercel (Gratis)

**Tujuan:** menghubungkan repo GitHub ke Vercel + memasang variabel environment, lalu deploy.

1. Buka **<https://vercel.com>** → **Sign up** → pilih **Continue with GitHub** (pakai akun yang sama dengan repo kamu).
2. Setelah masuk, klik tombol **Add New…** → pilih **Project**.
3. Vercel akan menampilkan daftar repo GitHub kamu. Cari repo **`Data_Viz`** lalu klik **Import**.
   > Jika repo belum muncul, klik **Adjust GitHub App Permissions** / **Connect Account** dan izinkan Vercel mengakses repo tersebut.
4. Sebelum menekan Deploy, **jangan buru-buru**. Kita pasang variabel environment dulu:
   - Di halaman konfigurasi project, cari bagian **Environment Variables** (bisa lewat tab bagian atas atau tombol **Add Env** / **Edit**).
   - Tambahkan **2 baris** variabel berikut (tempel hasil salinan dari **Bagian A**):
     | Name | Value |
     |------|-------|
     | `DATABASE_URL` | connection string **Pooled** (yang host-nya ada `-pooler`) |
     | `DIRECT_URL` | connection string **Direct** (yang host-nya **tanpa** `-pooler`) |
   - Di baris **Environment**, pastikan dicentang untuk **Production**, **Preview**, dan **Development** (atau setidaknya Production + Preview) supaya tersedia saat build dan saat aplikasi berjalan.
   - Klik **Save**.
5. Sekarang klik tombol **Deploy** dan tunggu proses build selesai (±1–3 menit).
   - Saat build, log akan menampilkan tahap **`prisma migrate deploy`** — di sinilah tabel (`Customer`, `Order`, `Payment`) otomatis dibuat di database Neon kamu.
   - Lalu tahap **Compile** dan **Build** Next.js.
6. Jika muncul tulisan **Congratulations!** / **Your app is live**, deploy berhasil. Klik tombol/badge URL `*.vercel.app` untuk membuka aplikasi.

**Selesai — aplikasimu sudah online gratis.** 🎉

---

## 📌 Bagian D — Cara Update Setelah Perubahan Kode

Setiap kali kamu mengubah kode dan sudah di-`push` ke `main`, Vercel **otomatis build & deploy ulang**. Cukup:

```powershell
git add .
git commit -m "Deskripsi perubahan"
git push
```

Lalu pantau prosesnya di halaman **Deployments** di dashboard Vercel.

---

## 🧯 Troubleshooting (masalah umum & solusinya)

| Gejala | Penyebab | Solusi |
|--------|----------|--------|
| Build gagal, log error `Environment variable not found: DATABASE_URL` | Variabel environment belum dipasang / belum dipilih environment-nya | Buka **Project → Settings → Environment Variables**, pastikan `DATABASE_URL` & `DIRECT_URL` terisi dan dicentang Production + Preview. Deploy ulang. |
| Build gagal di tahap `prisma migrate deploy` | `DIRECT_URL` salah / string salah salin | Pastikan `DIRECT_URL` memakai host **tanpa** `-pooler`, dan `DATABASE_URL` memakai host **dengan** `-pooler`. Cek juga tidak ada spasi/newline saat copy-paste. |
| Tabel belum muncul walau build sukses | Migrasi belum jalan / koneksi salah | Di Vercel, buka **Deployments → pilih deploy terbaru → Build Logs**, cari baris `prisma migrate deploy`. Jika perlu, jalankan manual dari lokal: `npx prisma migrate deploy` dengan `DATABASE_URL` di-set ke string Neon. |
| Aplikasi error 500 saat dibuka | Kredensial database salah atau database di-pause | Login Neon, pastikan project masih **Active** (jika **Idle/Paused**, klik Resume). Cek ulang `DATABASE_URL`. |
| Muncul error koneksi / timeout pertama kali | Neon Free auto-`scale-to-zero` setelah idle | Normal untuk paket gratis. Request pertama setelah diam bisa lambat (±0,3–1 detik), lalu cepat. |

---

## 🔐 Keamanan (jangan dilewatkan)

- File **`.env`** sudah masuk `.gitignore` sehingga **tidak ikut ter-upload** ke GitHub. Connection string Neon kamu tetap aman selama tidak dicopy ke file lain yang ikut di-commit.
- **Jangan pernah** menaruh `DATABASE_URL` / `DIRECT_URL` langsung di dalam kode (`.ts`/`.tsx`). Simpan hanya di `.env` (lokal) dan di **Environment Variables Vercel** (online).
- Kalau connection string pernah tidak sengaja dibagikan / masuk commit, **segera reset password** di dashboard Neon (menu **Reset password**) — connection string lama langsung mati.

---

## 💡 Alternatif lain (kalau butuh untuk kepertuhan usaha/komersial)

Vercel Hobby melarang pemakaian komersial. Jika aplikasi ini dipakai untuk operasional usaha dan ingin tetap gratis + sah, pertimbangkan kombinasi lain (sudah diringkas dari riset):

| Kombinasi | Kelebihan | Kekurangan |
|-----------|-----------|------------|
| **Render Free + Neon** | Boleh komersial; app jalan sebagai server persistent (`next start`) | Free instance **spin-down** setelah 15 menit idle (bangun ±1 menit); RAM terbatas |
| **Netlify Free + Neon** | Boleh komersial; mendukung Next.js | Kuota kredit terbatas (≈20 deploy produksi/bulan) |
| **Cloudflare Workers + Neon** | Bandwidth unlimited, 100K request/hari | Setup paling rumit (butuh adapter OpenNext + Hyperdrive untuk `pg`) |

Untuk memulai, cukup ikuti panduan Vercel + Neon di atas. Opsi alternatif bisa ditambahkan belakangan tanpa mengubah kode aplikasi.
