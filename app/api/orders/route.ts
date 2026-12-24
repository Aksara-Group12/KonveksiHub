import { NextRequest, NextResponse } from 'next/server'
import { getPrisma } from '@/lib/prisma'
import { normalizeOrderItems } from '@/lib/order-items'

// GET - Ambil semua orders
export async function GET(request: NextRequest) {
  try {
    const prisma = getPrisma()
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const customerId = searchParams.get('customerId')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    const where: any = {}
    if (status) where.status = status
    if (customerId) where.customerId = customerId

    if (startDate || endDate) {
      where.orderDate = {}
      if (startDate) where.orderDate.gte = new Date(startDate)
      if (endDate) where.orderDate.lte = new Date(endDate)
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        customer: true,
        items: {
          orderBy: { createdAt: 'asc' },
        },
        payments: {
          orderBy: { paymentDate: 'desc' },
        },
        _count: {
          select: { payments: true },
        },
      },
      orderBy: { orderDate: 'desc' },
    })

    // Calculate paid amount for each order
    const ordersWithPaidAmount = orders.map((order) => {
      const paidAmount = order.payments.reduce(
        (sum, payment) => sum + Number(payment.amount),
        0
      )
      const remainingAmount = Number(order.totalPrice) - paidAmount

      return {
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
      }
    })

    return NextResponse.json(ordersWithPaidAmount)
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}

// POST - Tambah order baru
export async function POST(request: NextRequest) {
  try {
    const prisma = getPrisma()
    const body = await request.json()
    const {
      customerId,
      description,
      quantity,
      unit,
      pricePerUnit,
      shippingFee,
      shippingFeeDescription,
      items,
      specifications,
      orderDate,
      dueDate,
      notes,
    } = body

    const rawItems =
      Array.isArray(items) && items.length > 0
        ? items
        : description && quantity && pricePerUnit !== undefined
        ? [{ description, quantity, unit, pricePerUnit }]
        : []

    if (!customerId || rawItems.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const normalized = normalizeOrderItems(rawItems)
    const parsedShippingFee = Math.max(0, parseFloat(String(shippingFee)) || 0)
    const shippingDesc =
      shippingFeeDescription !== undefined && shippingFeeDescription !== null
        ? String(shippingFeeDescription).trim() || null
        : parsedShippingFee > 0
        ? "Ongkos Kirim"
        : null
    const finalTotalPrice = normalized.totalPrice + parsedShippingFee

    const parsedOrderDate = orderDate
      ? new Date(orderDate.includes('T') ? orderDate : `${orderDate}T12:00:00`)
      : new Date()

    // Generate order number (ORD-YYYY-XXX)
    const year = parsedOrderDate.getFullYear()
    const lastOrder = await prisma.order.findFirst({
      where: {
        orderNumber: {
          startsWith: `ORD-${year}-`,
        },
      },
      orderBy: { orderNumber: 'desc' },
    })

    let orderNumber: string
    if (lastOrder) {
      const lastNum = parseInt(lastOrder.orderNumber.split('-')[2])
      const nextNum = (lastNum + 1).toString().padStart(3, '0')
      orderNumber = `ORD-${year}-${nextNum}`
    } else {
      orderNumber = `ORD-${year}-001`
    }

    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerId,
        description: normalized.description,
        quantity: normalized.quantity,
        unit: normalized.unit,
        pricePerUnit: normalized.pricePerUnit,
        shippingFee: parsedShippingFee,
        shippingFeeDescription: shippingDesc,
        totalPrice: finalTotalPrice,
        specifications,
        orderDate: parsedOrderDate,
        dueDate: dueDate ? new Date(dueDate) : null,
        notes,
        status: 'PENDING',
        items: {
          create: normalized.items,
        },
      },
      include: {
        customer: true,
        items: {
          orderBy: { createdAt: 'asc' },
        },
      },
    })

    return NextResponse.json(
      {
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
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    )
  }
}

// PATCH - Update order status
export async function PATCH(request: NextRequest) {
  try {
    const prisma = getPrisma()
    const body = await request.json()
    const { id, status, completedDate } = body

    if (!id || !status) {
      return NextResponse.json(
        { error: 'Order ID and status are required' },
        { status: 400 }
      )
    }

    const updateData: any = { status }
    if (status === 'COMPLETED' || status === 'READY') {
      updateData.completedDate = completedDate
        ? new Date(completedDate)
        : new Date()
    }

    const order = await prisma.order.update({
      where: { id },
      data: updateData,
      include: {
        customer: true,
        payments: true,
      },
    })

    return NextResponse.json({
      ...order,
      totalPrice: Number(order.totalPrice),
      pricePerUnit: Number(order.pricePerUnit),
    })
  } catch (error) {
    console.error('Error updating order:', error)
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    )
  }
}
