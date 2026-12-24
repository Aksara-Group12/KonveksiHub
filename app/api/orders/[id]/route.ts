import { NextRequest, NextResponse } from 'next/server'
import { getPrisma } from '@/lib/prisma'
import { normalizeOrderItems } from '@/lib/order-items'

// GET - Ambil detail order by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const prisma = getPrisma()
    const { id } = await params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        customer: true,
        items: {
          orderBy: { createdAt: 'asc' },
        },
        payments: {
          orderBy: { paymentDate: 'desc' },
        },
      },
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    const paidAmount = order.payments.reduce(
      (sum, payment) => sum + Number(payment.amount),
      0
    )
    const remainingAmount = Number(order.totalPrice) - paidAmount

    return NextResponse.json({
      ...order,
      totalPrice: Number(order.totalPrice),
      pricePerUnit: Number(order.pricePerUnit),
      shippingFee: Number(order.shippingFee || 0),
      shippingFeeDescription: order.shippingFeeDescription || null,
      items: order.items.map((item) => ({
        ...item,
        pricePerUnit: Number(item.pricePerUnit),
        subtotal: Number(item.subtotal),
      })),
      paidAmount,
      remainingAmount,
      isFullyPaid: remainingAmount <= 0,
    })
  } catch (error) {
    console.error('Error fetching order:', error)
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    )
  }
}

// PUT - Update data order & customer terkait
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const prisma = getPrisma()
    const { id } = await params;
    const body = await request.json()

    const {
      description,
      quantity,
      unit,
      pricePerUnit,
      shippingFee,
      shippingFeeDescription,
      items,
      status,
      specifications,
      orderDate,
      dueDate,
      notes,
      customerName,
      customerPhone,
      customerAddress,
    } = body

    // Cek order eksisting
    const existingOrder = await prisma.order.findUnique({
      where: { id },
      include: { customer: true },
    })

    if (!existingOrder) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    const hasItemsArray = Array.isArray(items) && items.length > 0
    const normalized = hasItemsArray ? normalizeOrderItems(items) : null

    const qty = normalized
      ? normalized.quantity
      : quantity !== undefined
      ? parseInt(quantity)
      : existingOrder.quantity
    const unitPrice = normalized
      ? normalized.pricePerUnit
      : pricePerUnit !== undefined
      ? parseFloat(pricePerUnit)
      : Number(existingOrder.pricePerUnit)
    const itemsSubtotal = normalized ? normalized.totalPrice : qty * unitPrice
    const parsedShippingFee =
      shippingFee !== undefined
        ? Math.max(0, parseFloat(String(shippingFee)) || 0)
        : Number(existingOrder.shippingFee || 0)
    const shippingDesc =
      shippingFeeDescription !== undefined
        ? String(shippingFeeDescription || '').trim() || null
        : existingOrder.shippingFeeDescription
    const totalPrice = itemsSubtotal + parsedShippingFee

    // Update customer jika ada info customer yang diedit
    if (existingOrder.customerId && (customerName || customerPhone !== undefined || customerAddress !== undefined)) {
      await prisma.customer.update({
        where: { id: existingOrder.customerId },
        data: {
          ...(customerName ? { name: customerName.trim() } : {}),
          ...(customerPhone !== undefined ? { phone: customerPhone?.trim() || null } : {}),
          ...(customerAddress !== undefined ? { address: customerAddress?.trim() || null } : {}),
        },
      })
    }

    const updateData: any = {
      ...(normalized
        ? {
            description: normalized.description,
            quantity: normalized.quantity,
            unit: normalized.unit,
            pricePerUnit: normalized.pricePerUnit,
            items: {
              deleteMany: {},
              create: normalized.items,
            },
          }
        : {
            ...(description !== undefined ? { description: description.trim() } : {}),
            ...(quantity !== undefined ? { quantity: qty } : {}),
            ...(unit !== undefined ? { unit } : {}),
            ...(pricePerUnit !== undefined ? { pricePerUnit: unitPrice } : {}),
          }),
      totalPrice,
      ...(shippingFee !== undefined ? { shippingFee: parsedShippingFee } : {}),
      ...(shippingFeeDescription !== undefined ? { shippingFeeDescription: shippingDesc } : {}),
      ...(status !== undefined ? { status } : {}),
      ...(specifications !== undefined ? { specifications: specifications?.trim() || null } : {}),
      ...(orderDate
        ? {
            orderDate: new Date(
              orderDate.includes('T') ? orderDate : `${orderDate}T12:00:00`
            ),
          }
        : {}),
      ...(dueDate !== undefined ? { dueDate: dueDate ? new Date(dueDate) : null } : {}),
      ...(notes !== undefined ? { notes: notes?.trim() || null } : {}),
    }

    if (status === 'COMPLETED' && !existingOrder.completedDate) {
      updateData.completedDate = new Date()
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: updateData,
      include: {
        customer: true,
        items: {
          orderBy: { createdAt: 'asc' },
        },
        payments: {
          orderBy: { paymentDate: 'desc' },
        },
      },
    })

    const paidAmount = updatedOrder.payments.reduce(
      (sum, payment) => sum + Number(payment.amount),
      0
    )
    const remainingAmount = Number(updatedOrder.totalPrice) - paidAmount

    return NextResponse.json({
      ...updatedOrder,
      totalPrice: Number(updatedOrder.totalPrice),
      pricePerUnit: Number(updatedOrder.pricePerUnit),
      items: updatedOrder.items.map((item) => ({
        ...item,
        pricePerUnit: Number(item.pricePerUnit),
        subtotal: Number(item.subtotal),
      })),
      paidAmount,
      remainingAmount,
      isFullyPaid: remainingAmount <= 0,
    })
  } catch (error) {
    console.error('Error updating order:', error)
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    )
  }
}

// DELETE - Hapus order beserta pembayarannya
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const prisma = getPrisma()
    const { id } = await params;

    const existingOrder = await prisma.order.findUnique({
      where: { id },
      select: { id: true, orderNumber: true },
    })

    if (!existingOrder) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Hapus relasi payment terlebih dahulu agar aman dan konsisten
    await prisma.payment.deleteMany({
      where: { orderId: id },
    })

    // Hapus data order
    await prisma.order.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: `Pesanan ${existingOrder.orderNumber} berhasil dihapus`,
    })
  } catch (error) {
    console.error('Error deleting order:', error)
    return NextResponse.json(
      { error: 'Failed to delete order' },
      { status: 500 }
    )
  }
}
