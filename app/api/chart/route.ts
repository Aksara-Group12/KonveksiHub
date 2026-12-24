import { NextResponse } from 'next/server'
import { getPrisma } from '@/lib/prisma'

// GET - Ambil data chart pemasukan (6 bulan terakhir)
export async function GET() {
  try {
    const prisma = getPrisma()
    const now = new Date()
    const start = new Date(now.getFullYear(), now.getMonth() - 5, 1)

    const payments = await prisma.payment.findMany({
      where: { paymentDate: { gte: start } },
      select: { paymentDate: true, amount: true },
    })

    // Siapkan 6 bucket bulan, kuncinya tahun-bulan
    const buckets = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      buckets.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        name: d.toLocaleString('id-ID', { month: 'short' }),
        income: 0,
      })
    }
    const byKey = new Map(buckets.map((b) => [b.key, b]))

    // Masukkan pembayaran ke bucket-nya
    for (const p of payments) {
      const d = new Date(p.paymentDate)
      const bucket = byKey.get(`${d.getFullYear()}-${d.getMonth()}`)
      if (bucket) bucket.income += Number(p.amount)
    }

    return NextResponse.json(
      buckets.map(({ name, income }) => ({ name, income }))
    )
  } catch (error) {
    console.error('Error fetching chart data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch chart data' },
      { status: 500 }
    )
  }
}