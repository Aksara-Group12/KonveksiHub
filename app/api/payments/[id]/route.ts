import { NextRequest, NextResponse } from 'next/server'
import { getPrisma } from '@/lib/prisma'

// PATCH - Update pembayaran by ID (metode, nominal, tipe, tanggal, penerima, dll)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const prisma = getPrisma()
    const { id } = await params
    const body = await request.json()
    const {
      amount,
      paymentType,
      paymentDate,
      notes,
      paymentMethod,
      accountNumber,
      accountName,
      bankName,
      receivedBy,
      signatureType,
      signatureData,
    } = body

    const existing = await prisma.payment.findUnique({
      where: { id },
      include: {
        order: true,
      },
    })
    if (!existing) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    const updateData: Record<string, unknown> = {}

    if (amount !== undefined) {
      const parsedAmount = parseFloat(amount)
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        return NextResponse.json(
          { error: 'Jumlah pembayaran harus lebih dari 0' },
          { status: 400 }
        )
      }
      updateData.amount = parsedAmount
    }

    if (paymentType !== undefined) {
      updateData.paymentType = paymentType
    }

    if (paymentDate !== undefined) {
      updateData.paymentDate = new Date(paymentDate)
    }

    if (notes !== undefined) {
      updateData.notes = notes ? String(notes).trim() : null
    }

    if (paymentMethod !== undefined) {
      if (typeof paymentMethod !== 'string' || !paymentMethod.trim()) {
        return NextResponse.json(
          { error: 'Metode pembayaran tidak boleh kosong' },
          { status: 400 }
        )
      }
      updateData.paymentMethod = paymentMethod.trim()
      updateData.accountNumber = accountNumber ? String(accountNumber).trim() : null
      updateData.accountName = accountName ? String(accountName).trim() : null
      updateData.bankName = bankName ? String(bankName).trim() : null
    }

    if (receivedBy !== undefined) {
      if (typeof receivedBy !== 'string' || !receivedBy.trim()) {
        return NextResponse.json(
          { error: 'Nama penerima tidak boleh kosong' },
          { status: 400 }
        )
      }
      updateData.receivedBy = receivedBy.trim()
    }

    if (signatureType !== undefined) {
      updateData.signatureType = signatureType
      if (signatureType !== 'CUSTOM') {
        updateData.signatureData = null
      }
    }

    if (signatureData !== undefined && (signatureType === 'CUSTOM' || existing.signatureType === 'CUSTOM')) {
      updateData.signatureData = signatureData ? String(signatureData) : null
    }

    const updated = await prisma.payment.update({
      where: { id },
      data: updateData,
    })

    // Jika nominal berubah, periksa apakah status order perlu disesuaikan
    if (amount !== undefined) {
      const allPayments = await prisma.payment.findMany({
        where: { orderId: existing.orderId },
      })
      const totalPaid = allPayments.reduce((sum, p) => sum + Number(p.amount), 0)
      const orderTotal = Number(existing.order.totalPrice)

      if (totalPaid >= orderTotal && existing.order.status === 'PENDING') {
        await prisma.order.update({
          where: { id: existing.orderId },
          data: { status: 'PRODUCTION' },
        })
      }
    }

    return NextResponse.json({
      ...updated,
      amount: Number(updated.amount),
    })
  } catch (error) {
    console.error('Error updating payment:', error)
    return NextResponse.json(
      { error: 'Failed to update payment' },
      { status: 500 }
    )
  }
}

// DELETE - Hapus payment by ID
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const prisma = getPrisma()
    const { id } = await params

    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        order: true,
      },
    })

    if (!payment) {
      return NextResponse.json({ error: 'Pembayaran tidak ditemukan' }, { status: 404 })
    }

    const orderId = payment.orderId

    // Hapus payment
    await prisma.payment.delete({
      where: { id },
    })

    // Hitung ulang akumulasi pembayaran pesanan ini
    const remainingPayments = await prisma.payment.findMany({
      where: { orderId },
    })
    const totalPaid = remainingPayments.reduce((sum, p) => sum + Number(p.amount), 0)

    // Jika total terbayar kembali 0 dan status sebelumnya PRODUCTION, kembalikan ke PENDING
    if (totalPaid === 0 && payment.order.status === 'PRODUCTION') {
      await prisma.order.update({
        where: { id: orderId },
        data: { status: 'PENDING' },
      })
    }

    return NextResponse.json({
      success: true,
      message: `Kwitansi No. ${payment.receiptNumber} berhasil dihapus`,
      orderId,
      remainingPaymentsCount: remainingPayments.length,
      totalPaid,
    })
  } catch (error) {
    console.error('Error deleting payment:', error)
    return NextResponse.json(
      { error: 'Failed to delete payment' },
      { status: 500 }
    )
  }
}
