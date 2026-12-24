import "dotenv/config";
import { defineConfig } from "prisma/config";

// Migrasi (prisma migrate deploy) memakai koneksi DIRECT_URL (non-pooled) sesuai
// rekomendasi Neon, karena migrasi bisa gagal lewat PgBouncer. Jika DIRECT_URL
// tidak di-set (mis. di local dev yang hanya punya DATABASE_URL), fallback ke DATABASE_URL.
const migrationUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: migrationUrl,
  },
});