import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
  prismaUrl: string | undefined
}

function createClient(connectionString: string | undefined) {
  const adapter = new PrismaPg({ connectionString })
  return new PrismaClient({ adapter })
}

// Singleton di semua environment.
// Di Vercel Node runtime proses di-reuse antar request, jadi cukup satu client
// (membuat client baru per request akan membocorkan koneksi ke Neon).
// Di development, singleton juga mencegah hot reload membuka banyak koneksi,
// dan otomatis di-refresh jika DATABASE_URL berubah (mis. setelah .env dibuat/diubah).
export function getPrisma(): PrismaClient {
  const connectionString = process.env.DATABASE_URL

  if (!connectionString) {
    return createClient(undefined)
  }

  if (!globalForPrisma.prisma || globalForPrisma.prismaUrl !== connectionString) {
    if (globalForPrisma.prisma) {
      void globalForPrisma.prisma.$disconnect().catch(() => {})
    }
    globalForPrisma.prisma = createClient(connectionString)
    globalForPrisma.prismaUrl = connectionString
  }

  return globalForPrisma.prisma
}