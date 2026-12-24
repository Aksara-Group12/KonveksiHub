"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { formatRupiah, formatDate } from "@/lib/utils";
import { ORDER_STATUS_LABELS, UNIT_OPTIONS } from "@/lib/company-config";
import {
  DemoOrder,
  loadDemoOrders,
  saveDemoOrders,
  resetDemoOrders,
} from "@/lib/demo-storage";

const STATUS_BADGE: Record<DemoOrder["status"], string> = {
  PENDING: "bg-[#F5F6F7] text-[#454745] border border-[#E2E5E8]",
  PRODUCTION: "bg-[#EFF6FF] text-[#0066FF] border border-[#0066FF]/20",
  READY: "bg-[#ECFDF5] text-[#0F766E] border border-[#0F766E]/20",
  COMPLETED: "bg-[#F5F6F7] text-[#0E0F0C] border border-[#E2E5E8]",
  CANCELLED: "bg-rose-50 text-rose-700 border border-rose-200",
};

export default function DemoDashboardPage() {
  const [orders, setOrders] = useState<DemoOrder[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [dateRange, setDateRange] = useState<"ALL" | "TODAY" | "7D">("ALL");

  // Modals & Inline Editing
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [isPaymentFormOpen, setIsPaymentFormOpen] = useState(false);
  const [editingPaymentId, setEditingPaymentId] = useState<string | null>(null);
  const [editPayAmount, setEditPayAmount] = useState<number>(0);
  const [editPayType, setEditPayType] = useState<"DP" | "CICILAN" | "PELUNASAN">("CICILAN");
  const [editPayMethod, setEditPayMethod] = useState("Transfer Bank");

  // Add Order Form State
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [itemDesc, setItemDesc] = useState("");
  const [itemQty, setItemQty] = useState<number>(50);
  const [itemUnit, setItemUnit] = useState("pcs");
  const [itemPrice, setItemPrice] = useState<number>(50000);
  const [shippingFee, setShippingFee] = useState<number>(0);
  const [initialDp, setInitialDp] = useState<number>(0);
  const [dpMethod, setDpMethod] = useState("Transfer Bank");

  // Add Payment Form State
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payType, setPayType] = useState<"DP" | "CICILAN" | "PELUNASAN">("CICILAN");
  const [payMethod, setPayMethod] = useState("Transfer Bank");

  useEffect(() => {
    const initial = loadDemoOrders();
    setOrders(initial);
    setLoaded(true);
  }, []);

  const updateOrders = (next: DemoOrder[]) => {
    setOrders(next);
    saveDemoOrders(next);
  };

  const handleResetDemo = () => {
    const fresh = resetDemoOrders();
    setOrders(fresh);
    setSelectedOrderId(null);
  };

  const filteredByDate = useMemo(() => {
    if (dateRange === "ALL") return orders;
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const sevenDaysAgo = startOfToday - 7 * 86400000;

    return orders.filter((o) => {
      const t = new Date(o.orderDate).getTime();
      if (dateRange === "TODAY") return t >= startOfToday;
      return t >= sevenDaysAgo;
    });
  }, [orders, dateRange]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "ALL") return filteredByDate;
    if (statusFilter === "UNPAID") return filteredByDate.filter((o) => o.remainingAmount > 0);
    return filteredByDate.filter((o) => o.status === statusFilter);
  }, [filteredByDate, statusFilter]);

  const summary = useMemo(() => {
    const total = filteredByDate.length;
    const totalRevenue = filteredByDate.reduce((acc, o) => acc + o.totalPrice, 0);
    const totalPaid = filteredByDate.reduce((acc, o) => acc + o.paidAmount, 0);
    const totalPending = filteredByDate.reduce((acc, o) => acc + o.remainingAmount, 0);
    const unpaidCount = filteredByDate.filter((o) => o.remainingAmount > 0).length;
    return { total, totalRevenue, totalPaid, totalPending, unpaidCount };
  }, [filteredByDate]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const openNewOrderModal = () => {
    setEditingOrderId(null);
    setCustomerName("");
    setCustomerPhone("");
    setItemDesc("");
    setItemQty(50);
    setItemUnit("pcs");
    setItemPrice(50000);
    setShippingFee(0);
    setInitialDp(0);
    setDpMethod("Transfer Bank");
    setIsAddOpen(true);
  };

  const openEditOrderModal = (order: DemoOrder) => {
    setEditingOrderId(order.id);
    setCustomerName(order.customer.name);
    setCustomerPhone(order.customer.phone === "08xx-xxxx-xxxx" ? "" : order.customer.phone);
    setItemDesc(order.description);
    setItemQty(order.quantity);
    setItemUnit(order.unit || "pcs");
    setItemPrice(
      order.items[0]?.pricePerUnit ||
        Math.round((order.totalPrice - (order.shippingFee || 0)) / Math.max(1, order.quantity))
    );
    setShippingFee(order.shippingFee || 0);
    setIsAddOpen(true);
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !itemDesc.trim() || itemQty <= 0 || itemPrice <= 0) return;

    const subtotal = itemQty * itemPrice;
    const totalPrice = subtotal + (shippingFee || 0);

    if (editingOrderId) {
      const next = orders.map((o) => {
        if (o.id !== editingOrderId) return o;
        const nextRemaining = Math.max(0, totalPrice - o.paidAmount);
        return {
          ...o,
          description: itemDesc.trim(),
          quantity: itemQty,
          unit: itemUnit,
          totalPrice,
          shippingFee: shippingFee || 0,
          shippingFeeDescription: shippingFee > 0 ? o.shippingFeeDescription || "Ongkos Kirim" : undefined,
          remainingAmount: nextRemaining,
          customer: {
            name: customerName.trim(),
            phone: customerPhone.trim() || "08xx-xxxx-xxxx",
          },
          items: [
            {
              id: o.items[0]?.id || `demo-item-${Date.now()}`,
              description: itemDesc.trim(),
              quantity: itemQty,
              unit: itemUnit,
              pricePerUnit: itemPrice,
              subtotal,
            },
          ],
        };
      });
      updateOrders(next);
      setIsAddOpen(false);
      setEditingOrderId(null);
      return;
    }

    const paidAmount = Math.min(Math.max(0, initialDp || 0), totalPrice);
    const remainingAmount = Math.max(0, totalPrice - paidAmount);
    const seq = orders.length + 42;
    const nowIso = new Date().toISOString();

    const newOrder: DemoOrder = {
      id: `demo-ord-${Date.now()}`,
      orderNumber: `ORD-2026-0${seq}`,
      description: itemDesc.trim(),
      quantity: itemQty,
      unit: itemUnit,
      totalPrice,
      shippingFee: shippingFee || 0,
      shippingFeeDescription: shippingFee > 0 ? "Ongkos Kirim" : undefined,
      paidAmount,
      remainingAmount,
      status: remainingAmount === 0 ? "COMPLETED" : "PENDING",
      orderDate: nowIso,
      customer: {
        name: customerName.trim(),
        phone: customerPhone.trim() || "08xx-xxxx-xxxx",
      },
      items: [
        {
          id: `demo-item-${Date.now()}`,
          description: itemDesc.trim(),
          quantity: itemQty,
          unit: itemUnit,
          pricePerUnit: itemPrice,
          subtotal,
        },
      ],
      payments:
        paidAmount > 0
          ? [
              {
                id: `demo-pay-${Date.now()}`,
                receiptNumber: `KW-2026-0${seq}-1`,
                paymentType: paidAmount >= totalPrice ? "PELUNASAN" : "DP",
                amount: paidAmount,
                paymentMethod: dpMethod,
                paymentDate: nowIso,
              },
            ]
          : [],
    };

    updateOrders([newOrder, ...orders]);
    setIsAddOpen(false);
    setCustomerName("");
    setCustomerPhone("");
    setItemDesc("");
    setItemQty(50);
    setItemPrice(50000);
    setShippingFee(0);
    setInitialDp(0);
  };

  const handleStatusChange = (orderId: string, nextStatus: DemoOrder["status"]) => {
    const next = orders.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o));
    updateOrders(next);
  };

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || payAmount <= 0) return;

    const actualPay = Math.min(payAmount, selectedOrder.remainingAmount);
    if (actualPay <= 0) return;

    const nextPaid = selectedOrder.paidAmount + actualPay;
    const nextRemaining = Math.max(0, selectedOrder.totalPrice - nextPaid);
    const nextStatus = nextRemaining === 0 ? "COMPLETED" : selectedOrder.status;

    const newPayment = {
      id: `demo-pay-${Date.now()}`,
      receiptNumber: `KW-${selectedOrder.orderNumber}-${selectedOrder.payments.length + 1}`,
      paymentType: nextRemaining === 0 ? ("PELUNASAN" as const) : payType,
      amount: actualPay,
      paymentMethod: payMethod,
      paymentDate: new Date().toISOString(),
    };

    const next = orders.map((o) =>
      o.id === selectedOrder.id
        ? {
            ...o,
            paidAmount: nextPaid,
            remainingAmount: nextRemaining,
            status: nextStatus,
            payments: [...o.payments, newPayment],
          }
        : o
    );

    updateOrders(next);
    setPayAmount(nextRemaining);
    setIsPaymentFormOpen(false);
  };

  const handleUpdatePaymentMethodInline = (
    orderId: string,
    paymentId: string,
    nextMethod: string
  ) => {
    const next = orders.map((o) => {
      if (o.id !== orderId) return o;
      return {
        ...o,
        payments: o.payments.map((p) =>
          p.id === paymentId ? { ...p, paymentMethod: nextMethod } : p
        ),
      };
    });
    updateOrders(next);
  };

  const handleSavePaymentEdit = (orderId: string, paymentId: string) => {
    if (editPayAmount <= 0) return;
    const next = orders.map((o) => {
      if (o.id !== orderId) return o;
      const nextPayments = o.payments.map((p) =>
        p.id === paymentId
          ? {
              ...p,
              amount: editPayAmount,
              paymentType: editPayType,
              paymentMethod: editPayMethod,
            }
          : p
      );
      const nextPaid = nextPayments.reduce((sum, p) => sum + p.amount, 0);
      const nextRemaining = Math.max(0, o.totalPrice - nextPaid);
      const nextStatus: DemoOrder["status"] =
        nextRemaining === 0
          ? "COMPLETED"
          : o.status === "COMPLETED"
          ? "PRODUCTION"
          : o.status;
      return {
        ...o,
        paidAmount: nextPaid,
        remainingAmount: nextRemaining,
        status: nextStatus,
        payments: nextPayments,
      };
    });
    updateOrders(next);
    setEditingPaymentId(null);
  };

  const handleDeletePayment = (orderId: string, paymentId: string) => {
    const next = orders.map((o) => {
      if (o.id !== orderId) return o;
      const nextPayments = o.payments.filter((p) => p.id !== paymentId);
      const nextPaid = nextPayments.reduce((sum, p) => sum + p.amount, 0);
      const nextRemaining = Math.max(0, o.totalPrice - nextPaid);
      const nextStatus =
        nextRemaining > 0 && o.status === "COMPLETED" ? "PRODUCTION" : o.status;
      return {
        ...o,
        paidAmount: nextPaid,
        remainingAmount: nextRemaining,
        status: nextStatus,
        payments: nextPayments,
      };
    });
    updateOrders(next);
    const updated = next.find((o) => o.id === orderId);
    if (updated) setPayAmount(updated.remainingAmount);
  };

  const handleDeleteOrder = (orderId: string) => {
    updateOrders(orders.filter((o) => o.id !== orderId));
    if (selectedOrderId === orderId) setSelectedOrderId(null);
  };

  return (
    <div
      className="min-h-screen bg-[#FAFAFB] text-[#0E0F0C]"
      style={{ fontFamily: "var(--font-inter), 'Inter', sans-serif" }}
    >
      {/* Quiet Top Demo Utility Bar */}
      <div className="bg-white border-b border-[#E2E5E8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-11 flex items-center justify-between gap-4 text-xs text-[#454745]">
          <p className="truncate">
            Mode Demo: Data disimpan sementara di <span className="font-semibold text-[#0E0F0C]">localStorage</span> dan hilang otomatis saat tab ditutup.
          </p>
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 font-semibold text-[#0E0F0C] hover:text-[#0066FF] cursor-pointer shrink-0 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Clean Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Logo KonveksiHub"
              width={28}
              height={28}
              className="w-7 h-7 object-contain rounded"
            />
            <div>
              <h1
                className="text-xl sm:text-2xl font-black tracking-tight text-[#0E0F0C]"
                style={{ fontFamily: "'Mona Sans', 'Inter', sans-serif" }}
              >
                KonveksiHub
              </h1>
              <p className="text-xs sm:text-sm text-[#454745]">
                Kelola pesanan, status produksi, dan pembayaran demo
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="px-4 py-2 rounded-full border border-[#E2E5E8] bg-white text-[#0E0F0C] hover:bg-[#F5F6F7] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Beranda</span>
            </Link>
            <button
              type="button"
              onClick={openNewOrderModal}
              className="px-5 py-2 rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Pesanan</span>
            </button>
          </div>
        </div>

        {/* Unified 4-Column Metric Strip (No rainbow numbers, no floating icons) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#E2E5E8] rounded-2xl divide-y lg:divide-y-0 lg:divide-x divide-[#E2E5E8] overflow-hidden">
          <button
            type="button"
            onClick={() => setStatusFilter("ALL")}
            className={`p-4 sm:p-5 text-left cursor-pointer transition-colors ${
              statusFilter === "ALL" ? "bg-[#F5F6F7]" : "hover:bg-[#FAFAFB]"
            }`}
          >
            <div className="text-xs font-medium text-[#454745]">Total Pesanan</div>
            <div className="text-xl sm:text-2xl font-extrabold text-[#0E0F0C] mt-1">
              {summary.total}
            </div>
            <div className="text-xs text-[#454745] mt-1">Semua order masuk</div>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter("UNPAID")}
            className={`p-4 sm:p-5 text-left cursor-pointer transition-colors ${
              statusFilter === "UNPAID" ? "bg-[#EFF6FF]" : "hover:bg-[#FAFAFB]"
            }`}
          >
            <div className="text-xs font-medium text-[#454745]">Belum Lunas</div>
            <div className="text-xl sm:text-2xl font-extrabold text-[#0E0F0C] mt-1 truncate">
              {formatRupiah(summary.totalPending)}
            </div>
            <div className="text-xs text-[#454745] mt-1">{summary.unpaidCount} pesanan aktif</div>
          </button>

          <div className="p-4 sm:p-5">
            <div className="text-xs font-medium text-[#454745]">Sudah Terbayar</div>
            <div className="text-xl sm:text-2xl font-extrabold text-[#0E0F0C] mt-1 truncate">
              {formatRupiah(summary.totalPaid)}
            </div>
            <div className="text-xs text-[#0F766E] font-medium mt-1">Uang masuk</div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="text-xs font-medium text-[#454745]">Total Omset</div>
            <div className="text-xl sm:text-2xl font-extrabold text-[#0E0F0C] mt-1 truncate">
              {formatRupiah(summary.totalRevenue)}
            </div>
            <div className="text-xs text-[#454745] mt-1">Nilai keseluruhan</div>
          </div>
        </div>

        {/* Single Combined Toolbar: Status Tabs + Date Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {["ALL", "PENDING", "PRODUCTION", "READY", "COMPLETED"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  statusFilter === st
                    ? "bg-[#0E0F0C] text-white"
                    : "bg-white border border-[#E2E5E8] text-[#454745] hover:text-[#0E0F0C]"
                }`}
              >
                {st === "ALL"
                  ? "Semua Status"
                  : ORDER_STATUS_LABELS[st as keyof typeof ORDER_STATUS_LABELS]}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center bg-white border border-[#E2E5E8] rounded-full p-1 self-start sm:self-auto">
            {[
              { id: "ALL", label: "Semua" },
              { id: "TODAY", label: "Hari Ini" },
              { id: "7D", label: "7 Hari" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setDateRange(f.id as "ALL" | "TODAY" | "7D")}
                className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  dateRange === f.id
                    ? "bg-[#F5F6F7] text-[#0E0F0C]"
                    : "text-[#454745] hover:text-[#0E0F0C]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Clean Orders Table */}
        <div className="bg-white rounded-2xl border border-[#E2E5E8] overflow-hidden">
          {!loaded ? (
            <div className="p-10 text-center text-sm text-[#454745]">Memuat data demo...</div>
          ) : filteredOrders.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#454745]">
              Belum ada pesanan pada filter ini. Klik &ldquo;Buat Pesanan&rdquo; untuk mencoba.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F5F6F7] border-b border-[#E2E5E8] text-xs font-semibold text-[#454745]">
                    <th className="py-3.5 px-5">Order</th>
                    <th className="py-3.5 px-5">Pelanggan</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5">Total</th>
                    <th className="py-3.5 px-5">Sisa Tagihan</th>
                    <th className="py-3.5 px-5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E5E8] text-sm">
                  {filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      onClick={() => {
                        setSelectedOrderId(order.id);
                        setPayAmount(order.remainingAmount);
                        setIsPaymentFormOpen(false);
                        setEditingPaymentId(null);
                      }}
                      className="hover:bg-[#FAFAFB] cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-[#0E0F0C]">{order.orderNumber}</div>
                        <div className="text-xs text-[#454745] mt-0.5">
                          {order.description} ({order.quantity} {order.unit})
                        </div>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="font-medium text-[#0E0F0C]">{order.customer.name}</div>
                        <div className="text-xs text-[#454745] mt-0.5">
                          {formatDate(new Date(order.orderDate))}
                        </div>
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            STATUS_BADGE[order.status]
                          }`}
                        >
                          {ORDER_STATUS_LABELS[order.status]}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-[#0E0F0C]">
                        {formatRupiah(order.totalPrice)}
                      </td>
                      <td className="py-3.5 px-5 font-semibold">
                        {order.remainingAmount === 0 ? (
                          <span className="text-[#0F766E]">Lunas</span>
                        ) : (
                          <span className="text-[#0E0F0C]">{formatRupiah(order.remainingAmount)}</span>
                        )}
                      </td>
                      <td
                        className="py-3.5 px-5 text-right space-x-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Link
                          href={`/receipts/${order.id}`}
                          target="_blank"
                          className="inline-flex p-2 rounded-lg text-[#454745] hover:text-[#0066FF] hover:bg-[#EFF6FF] cursor-pointer transition-colors"
                          title="Cetak Kwitansi"
                        >
                          <Printer className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteOrder(order.id)}
                          className="p-2 rounded-lg text-[#454745] hover:text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors"
                          title="Hapus Pesanan"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Modal: Buat / Edit Pesanan */}
      {isAddOpen && (
        <div className="fixed inset-0 z-[60] bg-slate-900/30 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[#E2E5E8] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E5E8] mb-4">
              <h2 className="text-lg font-bold text-[#0E0F0C]">
                {editingOrderId ? "Edit Pesanan Demo" : "Buat Pesanan Demo"}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setIsAddOpen(false);
                  setEditingOrderId(null);
                }}
                className="p-1.5 rounded-lg text-[#454745] hover:bg-[#F5F6F7] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#454745] mb-1">
                    Nama Pelanggan *
                  </label>
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Contoh: BEM Teknik"
                    className="w-full px-3 py-2 rounded-xl border border-[#E2E5E8] bg-[#FAFAFB] focus:bg-white focus:outline-none focus:border-[#0066FF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#454745] mb-1">
                    No. WhatsApp
                  </label>
                  <input
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="08xx-xxxx-xxxx"
                    className="w-full px-3 py-2 rounded-xl border border-[#E2E5E8] bg-[#FAFAFB] focus:bg-white focus:outline-none focus:border-[#0066FF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#454745] mb-1">
                  Nama Produk / Pesanan *
                </label>
                <input
                  required
                  value={itemDesc}
                  onChange={(e) => setItemDesc(e.target.value)}
                  placeholder="Contoh: Kaos Sablon Cotton Combed 30s"
                  className="w-full px-3 py-2 rounded-xl border border-[#E2E5E8] bg-[#FAFAFB] focus:bg-white focus:outline-none focus:border-[#0066FF]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#454745] mb-1">Jumlah</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={itemQty}
                    onChange={(e) => setItemQty(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2E5E8] bg-[#FAFAFB] focus:bg-white focus:outline-none focus:border-[#0066FF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#454745] mb-1">Satuan</label>
                  <select
                    value={itemUnit}
                    onChange={(e) => setItemUnit(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2E5E8] bg-white focus:outline-none focus:border-[#0066FF]"
                  >
                    {UNIT_OPTIONS.map((u) => (
                      <option key={u.value} value={u.value}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#454745] mb-1">Harga/Unit</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={itemPrice}
                    onChange={(e) => setItemPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2E5E8] bg-[#FAFAFB] focus:bg-white focus:outline-none focus:border-[#0066FF]"
                  />
                </div>
              </div>

              <div className={`grid grid-cols-1 ${editingOrderId ? "" : "sm:grid-cols-3"} gap-3`}>
                <div>
                  <label className="block text-xs font-semibold text-[#454745] mb-1">Ongkir (Rp)</label>
                  <input
                    type="number"
                    min={0}
                    value={shippingFee}
                    onChange={(e) => setShippingFee(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2E5E8] bg-[#FAFAFB] focus:bg-white focus:outline-none focus:border-[#0066FF]"
                  />
                </div>
                {!editingOrderId && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#454745] mb-1">DP Awal (Rp)</label>
                      <input
                        type="number"
                        min={0}
                        value={initialDp}
                        onChange={(e) => setInitialDp(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border border-[#E2E5E8] bg-[#FAFAFB] focus:bg-white focus:outline-none focus:border-[#0066FF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#454745] mb-1">Metode</label>
                      <select
                        value={dpMethod}
                        onChange={(e) => setDpMethod(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#E2E5E8] bg-white focus:outline-none focus:border-[#0066FF]"
                      >
                        <option value="Transfer Bank">Transfer Bank</option>
                        <option value="QRIS">QRIS</option>
                        <option value="Tunai / Cash">Tunai / Cash</option>
                      </select>
                    </div>
                  </>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-[#F5F6F7] flex justify-between items-center">
                <span className="text-xs font-semibold text-[#454745]">Total Tagihan</span>
                <span className="text-base font-extrabold text-[#0E0F0C]">
                  {formatRupiah(itemQty * itemPrice + (shippingFee || 0))}
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddOpen(false);
                    setEditingOrderId(null);
                  }}
                  className="px-4 py-2 rounded-full border border-[#E2E5E8] font-semibold cursor-pointer hover:bg-[#F5F6F7]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white font-bold cursor-pointer"
                >
                  {editingOrderId ? "Simpan Perubahan" : "Simpan Pesanan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Detail Pesanan */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full border border-[#CBD5E1] shadow-xl max-h-[92vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="px-5 py-3.5 border-b border-[#E2E5E8] flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 shrink-0 bg-white">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2
                    className="text-base sm:text-lg font-extrabold text-[#0E0F0C] tracking-tight"
                    style={{ fontFamily: "'Mona Sans', 'Inter', sans-serif" }}
                  >
                    Detail Pesanan
                  </h2>
                  <span className="px-2 py-0.5 rounded border border-[#CBD5E1] bg-[#F5F6F7] text-[11px] font-bold font-mono text-[#0E0F0C]">
                    {selectedOrder.orderNumber}
                  </span>
                </div>
                <p className="text-xs text-[#454745] mt-0.5">
                  Dibuat: {formatDate(new Date(selectedOrder.orderDate))}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Link
                  href={`/receipts/${selectedOrder.id}?doc=nota`}
                  target="_blank"
                  className="px-2.5 py-1.5 rounded-md border border-[#CBD5E1] bg-white hover:bg-[#F5F6F7] text-[#0E0F0C] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Printer className="w-3.5 h-3.5 text-[#0F766E]" />
                  <span>Cetak Nota</span>
                </Link>
                <button
                  type="button"
                  onClick={() => openEditOrderModal(selectedOrder)}
                  className="px-2.5 py-1.5 rounded-md border border-[#CBD5E1] bg-white hover:bg-[#F5F6F7] text-[#0E0F0C] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5 text-[#0066FF]" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteOrder(selectedOrder.id)}
                  className="px-2.5 py-1.5 rounded-md border border-[#CBD5E1] bg-white hover:bg-rose-50 hover:border-rose-300 text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrderId(null)}
                  className="p-1.5 rounded-md text-[#454745] hover:text-[#0E0F0C] hover:bg-[#F5F6F7] cursor-pointer transition-colors"
                  aria-label="Tutup modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="px-5 py-4 overflow-y-auto space-y-4 flex-1">
              {/* INFORMASI PELANGGAN */}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#454745] mb-1.5">
                  Informasi Pelanggan
                </div>
                <div className="rounded-md border border-[#CBD5E1] divide-y divide-[#E2E5E8] text-sm">
                  <div className="flex items-center justify-between px-3.5 py-2">
                    <span className="text-[#454745]">Nama</span>
                    <span className="font-bold text-[#0E0F0C]">{selectedOrder.customer.name}</span>
                  </div>
                  {selectedOrder.customer.phone &&
                    selectedOrder.customer.phone !== "08xx-xxxx-xxxx" && (
                      <div className="flex items-center justify-between px-3.5 py-2">
                        <span className="text-[#454745]">No. WhatsApp</span>
                        <span className="font-medium text-[#0E0F0C] tabular-nums">
                          {selectedOrder.customer.phone}
                        </span>
                      </div>
                    )}
                </div>
              </div>

              {/* DETAIL PESANAN */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#454745]">
                    Detail Pesanan
                  </span>
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-[#454745] font-medium">Status:</span>
                    <select
                      value={selectedOrder.status}
                      onChange={(e) =>
                        handleStatusChange(
                          selectedOrder.id,
                          e.target.value as DemoOrder["status"]
                        )
                      }
                      className="px-2.5 py-1 rounded-md border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0E0F0C] focus:outline-none focus:border-[#0066FF] cursor-pointer"
                    >
                      {(["PENDING", "PRODUCTION", "READY", "COMPLETED", "CANCELLED"] as const).map(
                        (st) => (
                          <option key={st} value={st}>
                            {ORDER_STATUS_LABELS[st]}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>

                <div className="rounded-md border border-[#CBD5E1] divide-y divide-[#E2E5E8] text-sm">
                  <div className="flex items-center justify-between gap-4 px-3.5 py-2">
                    <span className="text-[#454745]">Produk / Deskripsi</span>
                    <span className="font-semibold text-[#0E0F0C] text-right">
                      {selectedOrder.description}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2">
                    <span className="text-[#454745]">Jumlah (Qty)</span>
                    <span className="font-semibold text-[#0E0F0C] tabular-nums">
                      {selectedOrder.quantity} {selectedOrder.unit}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2">
                    <span className="text-[#454745]">Harga per Satuan</span>
                    <span className="font-semibold text-[#0E0F0C] tabular-nums">
                      {formatRupiah(
                        selectedOrder.items[0]?.pricePerUnit ||
                          Math.round(
                            (selectedOrder.totalPrice - (selectedOrder.shippingFee || 0)) /
                              Math.max(1, selectedOrder.quantity)
                          )
                      )}
                    </span>
                  </div>
                  {selectedOrder.shippingFee > 0 && (
                    <div className="flex items-center justify-between px-3.5 py-2">
                      <span className="text-[#454745]">
                        {selectedOrder.shippingFeeDescription || "Ongkos Kirim"}
                      </span>
                      <span className="font-semibold text-[#0E0F0C] tabular-nums">
                        {formatRupiah(selectedOrder.shippingFee)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#F8FAFC]">
                    <span className="font-bold text-[#0E0F0C]">Total Tagihan</span>
                    <span className="font-extrabold text-[#0E0F0C] tabular-nums">
                      {formatRupiah(selectedOrder.totalPrice)}
                    </span>
                  </div>
                </div>
              </div>

              {/* STATUS PEMBAYARAN */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#454745]">
                    Status Pembayaran
                  </span>
                  {selectedOrder.remainingAmount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsPaymentFormOpen((prev) => !prev);
                        setPayAmount(selectedOrder.remainingAmount);
                      }}
                      className="px-3 py-1 rounded-md bg-[#0E0F0C] hover:bg-black text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      + Terima Pembayaran
                    </button>
                  )}
                </div>

                <div className="rounded-md border border-[#CBD5E1] divide-y divide-[#E2E5E8] text-sm">
                  <div className="flex items-center justify-between px-3.5 py-2">
                    <span className="text-[#454745]">Sudah Dibayar</span>
                    <span className="font-bold text-[#0F766E] tabular-nums">
                      {formatRupiah(selectedOrder.paidAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#F8FAFC]">
                    <span className="font-bold text-[#0E0F0C]">Sisa Tagihan</span>
                    <span
                      className={`font-extrabold tabular-nums ${
                        selectedOrder.remainingAmount === 0 ? "text-[#0F766E]" : "text-[#0E0F0C]"
                      }`}
                    >
                      {selectedOrder.remainingAmount === 0
                        ? "Lunas (Rp 0)"
                        : formatRupiah(selectedOrder.remainingAmount)}
                    </span>
                  </div>
                </div>

                {/* Form Terima Pembayaran (toggle) */}
                {isPaymentFormOpen && selectedOrder.remainingAmount > 0 && (
                  <form
                    onSubmit={handleAddPayment}
                    className="mt-2.5 p-3.5 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0E0F0C]">
                        Catat Cicilan / Pelunasan
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsPaymentFormOpen(false)}
                        className="text-xs font-medium text-[#454745] hover:text-[#0E0F0C] cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                      <input
                        type="number"
                        min={1}
                        max={selectedOrder.remainingAmount}
                        required
                        value={payAmount || ""}
                        onChange={(e) => setPayAmount(Number(e.target.value))}
                        placeholder="Nominal"
                        className="px-3 py-1.5 rounded-md border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#0066FF]"
                      />
                      <select
                        value={payType}
                        onChange={(e) =>
                          setPayType(e.target.value as "DP" | "CICILAN" | "PELUNASAN")
                        }
                        className="px-3 py-1.5 rounded-md border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#0066FF]"
                      >
                        <option value="CICILAN">Cicilan</option>
                        <option value="PELUNASAN">Pelunasan</option>
                        <option value="DP">DP</option>
                      </select>
                      <select
                        value={payMethod}
                        onChange={(e) => setPayMethod(e.target.value)}
                        className="px-3 py-1.5 rounded-md border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#0066FF]"
                      >
                        <option value="Transfer Bank">Transfer Bank</option>
                        <option value="QRIS">QRIS</option>
                        <option value="Tunai / Cash">Tunai / Cash</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2 rounded-md bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors"
                    >
                      Simpan Pembayaran
                    </button>
                  </form>
                )}
              </div>

              {/* RIWAYAT KWITANSI / PEMBAYARAN */}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#454745] mb-1.5">
                  Riwayat Kwitansi / Pembayaran ({selectedOrder.payments.length})
                </div>
                {selectedOrder.payments.length === 0 ? (
                  <div className="p-4 rounded-md border border-dashed border-[#CBD5E1] text-xs text-[#454745] text-center">
                    Belum ada pembayaran yang tercatat untuk pesanan ini.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedOrder.payments.map((pay) => {
                      const isEditingPay = editingPaymentId === pay.id;
                      const payLabel =
                        pay.paymentType === "DP"
                          ? "DP"
                          : pay.paymentType === "PELUNASAN"
                          ? "Pelunasan"
                          : "Cicilan";

                      return (
                        <div
                          key={pay.id}
                          className="p-3.5 rounded-md border border-[#CBD5E1] bg-white space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-block px-2 py-0.5 rounded border border-[#CBD5E1] bg-[#F5F6F7] text-[11px] font-bold font-mono text-[#0E0F0C]">
                              {pay.receiptNumber}
                            </span>
                            <div className="flex items-center gap-3 text-xs font-semibold">
                              <Link
                                href={`/receipts/${selectedOrder.id}?paymentId=${pay.id}`}
                                target="_blank"
                                className="inline-flex items-center gap-1 text-[#0066FF] hover:text-[#0052CC] cursor-pointer"
                              >
                                <Printer className="w-3.5 h-3.5" />
                                <span>Cetak</span>
                              </Link>
                              <button
                                type="button"
                                onClick={() => {
                                  if (isEditingPay) {
                                    setEditingPaymentId(null);
                                  } else {
                                    setEditingPaymentId(pay.id);
                                    setEditPayAmount(pay.amount);
                                    setEditPayType(pay.paymentType);
                                    setEditPayMethod(pay.paymentMethod);
                                  }
                                }}
                                className="inline-flex items-center gap-1 text-[#454745] hover:text-[#0E0F0C] cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>{isEditingPay ? "Batal" : "Edit"}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeletePayment(selectedOrder.id, pay.id)}
                                className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-700 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </div>

                          {isEditingPay ? (
                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-1">
                              <input
                                type="number"
                                min={1}
                                value={editPayAmount || ""}
                                onChange={(e) => setEditPayAmount(Number(e.target.value))}
                                className="px-2.5 py-1.5 rounded-md border border-[#CBD5E1] text-xs bg-white focus:outline-none focus:border-[#0066FF]"
                              />
                              <select
                                value={editPayType}
                                onChange={(e) =>
                                  setEditPayType(
                                    e.target.value as "DP" | "CICILAN" | "PELUNASAN"
                                  )
                                }
                                className="px-2.5 py-1.5 rounded-md border border-[#CBD5E1] text-xs bg-white focus:outline-none focus:border-[#0066FF]"
                              >
                                <option value="DP">DP</option>
                                <option value="CICILAN">Cicilan</option>
                                <option value="PELUNASAN">Pelunasan</option>
                              </select>
                              <select
                                value={editPayMethod}
                                onChange={(e) => setEditPayMethod(e.target.value)}
                                className="px-2.5 py-1.5 rounded-md border border-[#CBD5E1] text-xs bg-white focus:outline-none focus:border-[#0066FF]"
                              >
                                <option value="Transfer Bank">Transfer Bank</option>
                                <option value="QRIS">QRIS</option>
                                <option value="Tunai / Cash">Tunai / Cash</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => handleSavePaymentEdit(selectedOrder.id, pay.id)}
                                className="px-3 py-1.5 rounded-md bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-semibold cursor-pointer"
                              >
                                Simpan
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="text-xs font-semibold text-[#0E0F0C]">
                                  {payLabel} · {pay.paymentMethod}
                                </div>
                                <select
                                  value={pay.paymentMethod}
                                  onChange={(e) =>
                                    handleUpdatePaymentMethodInline(
                                      selectedOrder.id,
                                      pay.id,
                                      e.target.value
                                    )
                                  }
                                  className="px-2 py-1 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] text-xs text-[#0E0F0C] focus:outline-none focus:border-[#0066FF] cursor-pointer"
                                >
                                  <option value="Transfer Bank">Transfer Bank</option>
                                  <option value="QRIS">QRIS</option>
                                  <option value="Tunai / Cash">Tunai / Cash</option>
                                </select>
                              </div>

                              <div className="flex items-center justify-between pt-1 border-t border-[#F1F5F9]">
                                <span className="text-[11px] text-[#454745]">
                                  {formatDate(new Date(pay.paymentDate))}
                                </span>
                                <span className="text-sm font-extrabold text-[#0E0F0C] tabular-nums">
                                  {formatRupiah(pay.amount)}
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 border-t border-[#E2E5E8] flex items-center justify-between gap-2 shrink-0 bg-[#F8FAFC]">
              <button
                type="button"
                onClick={() => handleDeleteOrder(selectedOrder.id)}
                className="px-3.5 py-2 rounded-md border border-[#CBD5E1] bg-white hover:bg-rose-50 hover:border-rose-300 text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Pesanan Ini</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditOrderModal(selectedOrder)}
                  className="px-4 py-2 rounded-md bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Pesanan</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrderId(null)}
                  className="px-4 py-2 rounded-md border border-[#CBD5E1] bg-white hover:bg-[#F5F6F7] text-[#0E0F0C] text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
