import { NextRequest, NextResponse } from 'next/server'
import { getPrisma } from '@/lib/prisma'

// POST - Tambah pembayaran baru
export async function POST(request: NextRequest) {
  try {
    const prisma = getPrisma()
    const body = await request.json()
    const {
      orderId,
      amount,
      paymentType,
      paymentMethod,
      accountNumber,
      accountName,
      bankName,
      paymentDate,
      notes,
      receivedBy,
      signatureType,
      signatureData,
    } = body

    if (!orderId || !amount || !paymentType || !paymentMethod) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Generate receipt number (numeric max + 1, menghindari salah urut string "9" > "10")
    const existingPayments = await prisma.payment.findMany({
      select: { receiptNumber: true },
    })

    const maxNum = existingPayments.reduce((max, p) => {
      const n = parseInt(p.receiptNumber, 10)
      return !isNaN(n) && n > max ? n : max
    }, 0)

    const receiptNumber = (maxNum + 1).toString()

    const payment = await prisma.payment.create({
      data: {
        receiptNumber,
        orderId,
        amount: parseFloat(amount),
        paymentType,
        paymentMethod,
        accountNumber,
        accountName,
        bankName,
        paymentDate: paymentDate ? new Date(paymentDate) : new Date(),
        notes,
        receivedBy: receivedBy?.trim() || 'Firzy Afriyan',
        signatureType: signatureType || 'DEFAULT',
        signatureData: signatureType === 'CUSTOM' && signatureData ? String(signatureData) : null,
      },
      include: {
        order: {
          include: {
            customer: true,
          },
        },
      },
    })

    // Check if order is fully paid, update status
    const allPayments = await prisma.payment.findMany({
      where: { orderId },
    })

    const totalPaid = allPayments.reduce(
      (sum, p) => sum + Number(p.amount),
      0
    )
    const orderTotal = Number(payment.order.totalPrice)

    if (totalPaid >= orderTotal && payment.order.status === 'PENDING') {
      await prisma.order.update({
        where: { id: orderId },
        data: { status: 'PRODUCTION' },
      })
    }

    return NextResponse.json(
      {
        ...payment,
        amount: Number(payment.amount),
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating payment:', error)
    return NextResponse.json(
      { error: 'Failed to create payment' },
      { status: 500 }
    )
  }
}

// GET - Ambil semua payments
export async function GET(request: NextRequest) {
  try {
    const prisma = getPrisma()
    const { searchParams } = new URL(request.url)
    const orderId = searchParams.get('orderId')

    const where: any = {}
    if (orderId) where.orderId = orderId

    const payments = await prisma.payment.findMany({
      where,
      include: {
        order: {
          include: {
            customer: true,
          },
        },
      },
      orderBy: { paymentDate: 'desc' },
    })

    return NextResponse.json(
      payments.map((p) => ({
        ...p,
        amount: Number(p.amount),
      }))
    )
  } catch (error) {
    console.error('Error fetching payments:', error)
    return NextResponse.json(
      { error: 'Failed to fetch payments' },
      { status: 500 }
    )
  }
}

// DELETE - Hapus payment via query param ?id=
export async function DELETE(request: NextRequest) {
  try {
    const prisma = getPrisma()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Payment ID is required' },
        { status: 400 }
      )
    }

    const payment = await prisma.payment.findUnique({
      where: { id },
    })

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    await prisma.payment.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: `Kwitansi No. ${payment.receiptNumber} berhasil dihapus`,
    })
  } catch (error) {
    console.error('Error deleting payment:', error)
    return NextResponse.json(
      { error: 'Failed to delete payment' },
      { status: 500 }
    )
  }
}
