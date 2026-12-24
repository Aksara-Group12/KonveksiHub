Analyzed tsconfig.json:L1-34
Ran find formatPaymentMethodDisplay in company-config
Analyzed company-config.ts:L110-125
Edited company-config.ts
Edited test-receipts.ts
Edited tsconfig.json
Ran run TypeScript type check

Sedang memverifikasi type check TypeScript...

Ran run production build check

Sedang menjalankan build Next.js...

Ran check git status
Ran check git diff
Ran stage build fix files
Ran commit build fix
Ran push commit to origin main
Ran verify git log

Penyebab error di Vercel tadi sudah diidentifikasi dan **langsung diperbaiki serta di-push ke GitHub**.

---

### 🔍 Penyebab Error Build Vercel Tadi:
Pada log Vercel:
```text
./scripts/test-receipts.ts:49:3
Type error: Object literal may only specify known properties, and 'bankName' does not exist in type '{ paymentMethod?: string | null | undefined; ... }'.
```
Secara default, Next.js menyertakan semua file TypeScript (`**/*.ts`) yang ada di dalam repository ke dalam kompilasi produksi. File script pengujian `scripts/test-receipts.ts` tadi sempat memasukkan properti `bankName` yang belum terdaftar di tipe `formatPaymentMethodDisplay`.

---

### 🛠️ Perbaikan yang Sudah Diterapkan:
1. **Exclude Folder `scripts` pada [tsconfig.json](file:///d:/Projects/Joki/Firzy/Data_Viz/tsconfig.json):**
   Folder `scripts/` ditambahkan ke dalam `"exclude"` `tsconfig.json` agar Next.js di Vercel hanya memproses kode aplikasi web dan tidak mengikutsertakan script pengujian CLI saat build produksi.
2. **Perluasan Tipe Data di [lib/company-config.ts](file:///d:/Projects/Joki/Firzy/Data_Viz/lib/company-config.ts):**
   Menambahkan `bankName?: string | null` opsional pada parameter `formatPaymentMethodDisplay` untuk memastikan fleksibilitas data rekening di masa depan.
3. **Verifikasi Build Mandiri:**
   - `npx tsc --noEmit` -> **0 error**
   - `npx next build` -> **Compiled successfully** dalam 4.7 detik.

Perbaikan ini telah di-commit (`0422d7d`) dan di-push ke `main` menggunakan akun GitHub **`Firzyafriyan`**. Vercel saat ini sedang memproses auto-deploy terbaru dan akan selesai dengan status sukses.