import { NextRequest, NextResponse } from 'next/server'
import { getPrisma } from '@/lib/prisma'
import { COMPANY_INFO } from '@/lib/company-config'
import { numberToWords } from '@/lib/number-to-words'

// GET - Generate receipt / nota data (bisa dari payment.id atau order.id)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const prisma = getPrisma()
    const { id } = await params;

    // 1. Coba cari payment by id
    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        order: {
          include: {
            customer: true,
            items: {
              orderBy: { createdAt: 'asc' },
            },
            payments: {
              orderBy: { paymentDate: 'asc' },
            },
          },
        },
      },
    })

    let order = payment?.order || null

    // 2. Jika bukan payment.id, coba cari langsung sebagai order.id atau orderNumber
    if (!payment) {
      order = await prisma.order.findFirst({
        where: {
          OR: [
            { id },
            { orderNumber: id },
          ],
        },
        include: {
          customer: true,
          items: {
            orderBy: { createdAt: 'asc' },
          },
          payments: {
            orderBy: { paymentDate: 'asc' },
          },
        },
      })
    }

    if (!payment && !order) {
      return NextResponse.json({ error: 'Nota / Kwitansi tidak ditemukan' }, { status: 404 })
    }

    const targetOrder = order!
    const totalOrderPrice = Number(targetOrder.totalPrice)

    const items =
      targetOrder.items.length > 0
        ? targetOrder.items.map((item) => ({
            id: item.id,
            description: item.description,
            quantity: item.quantity,
            unit: item.unit,
            pricePerUnit: Number(item.pricePerUnit),
            subtotal: Number(item.subtotal),
          }))
        : [
            {
              id: targetOrder.id,
              description: targetOrder.description,
              quantity: targetOrder.quantity,
              unit: targetOrder.unit,
              pricePerUnit: Number(targetOrder.pricePerUnit),
              subtotal: Number(targetOrder.totalPrice),
            },
          ]

    // Urutkan semua pembayaran pesanan ini secara kronologis
    const allPayments = (targetOrder.payments || []).slice().sort((a, b) => {
      const dateA = new Date(a.paymentDate).getTime()
      const dateB = new Date(b.paymentDate).getTime()
      if (dateA !== dateB) return dateA - dateB
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    })

    const totalPaidAll = allPayments.reduce((sum, p) => sum + Number(p.amount), 0)
    const remainingAmountAll = Math.max(0, totalOrderPrice - totalPaidAll)

    // Jika dicetak dari transaksi pembayaran spesifik (KWITANSI)
    if (payment) {
      const currentPaymentAmount = Number(payment.amount)

      let paidUpToThisPayment = 0
      let isPastCurrent = false

      for (const p of allPayments) {
        if (!isPastCurrent) {
          paidUpToThisPayment += Number(p.amount)
        }
        if (p.id === payment.id) {
          isPastCurrent = true
        }
      }

      if (paidUpToThisPayment === 0) {
        paidUpToThisPayment = currentPaymentAmount
      }

      let remainingAmount = Math.max(0, totalOrderPrice - paidUpToThisPayment)
      if (payment.paymentType === 'PELUNASAN' && remainingAmount <= 0) {
        remainingAmount = 0
      }

      const receiptData = {
        id: payment.id,
        orderId: targetOrder.id,
        documentType: 'KWITANSI',
        company: COMPANY_INFO,
        receiptNumber: payment.receiptNumber,
        date: payment.paymentDate,
        customer: {
          name: targetOrder.customer.name,
        },
        amount: currentPaymentAmount,
        amountInWords: numberToWords(currentPaymentAmount),
        paymentFor: targetOrder.description,
        quantity: targetOrder.quantity,
        unit: targetOrder.unit,
        pricePerUnit: Number(targetOrder.pricePerUnit),
        shippingFee: Number(targetOrder.shippingFee || 0),
        shippingFeeDescription: targetOrder.shippingFeeDescription || null,
        totalPrice: totalOrderPrice,
        totalPaid: paidUpToThisPayment,
        remainingAmount,
        paymentType: payment.paymentType,
        items,
        paymentMethod: payment.paymentMethod,
        accountNumber: payment.accountNumber,
        accountName: payment.accountName,
        bankName: payment.bankName,
        receivedBy: payment.receivedBy || COMPANY_INFO.defaultReceiverName,
        signatureType: payment.signatureType || 'DEFAULT',
        signatureData: payment.signatureData || null,
      }

      return NextResponse.json(receiptData)
    }

    // Jika dicetak langsung dari pesanan (NOTA PESANAN / TAGIHAN, walau belum dibayar sama sekali)
    const notaData = {
      id: targetOrder.id,
      orderId: targetOrder.id,
      documentType: 'NOTA',
      company: COMPANY_INFO,
      receiptNumber: targetOrder.orderNumber,
      date: targetOrder.orderDate,
      customer: {
        name: targetOrder.customer.name,
      },
      amount: totalOrderPrice,
      amountInWords: numberToWords(totalOrderPrice),
      paymentFor: targetOrder.description,
      quantity: targetOrder.quantity,
      unit: targetOrder.unit,
      pricePerUnit: Number(targetOrder.pricePerUnit),
      shippingFee: Number(targetOrder.shippingFee || 0),
      shippingFeeDescription: targetOrder.shippingFeeDescription || null,
      totalPrice: totalOrderPrice,
      totalPaid: totalPaidAll,
      remainingAmount: remainingAmountAll,
      paymentType: totalPaidAll === 0 ? 'UNPAID' : (remainingAmountAll === 0 ? 'PELUNASAN' : 'DP'),
      items,
      paymentMethod: `Transfer ${COMPANY_INFO.bankName || 'BCA'}`,
      accountNumber: COMPANY_INFO.accountNumber,
      accountName: COMPANY_INFO.accountName,
      bankName: COMPANY_INFO.bankName || 'BCA',
      receivedBy: COMPANY_INFO.defaultReceiverName,
      signatureType: 'DEFAULT',
      signatureData: null,
    }

    return NextResponse.json(notaData)
  } catch (error) {
    console.error('Error fetching receipt:', error)
    return NextResponse.json(
      { error: 'Failed to fetch receipt' },
      { status: 500 }
    )
  }
}
