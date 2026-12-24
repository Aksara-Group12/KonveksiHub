"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { formatRupiah, formatDate } from "@/lib/utils";
import { ORDER_STATUS_LABELS, UNIT_OPTIONS } from "@/lib/company-config";
import { numberToWords } from "@/lib/number-to-words";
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

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [receiptOrder, setReceiptOrder] = useState<DemoOrder | null>(null);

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
    setReceiptOrder(null);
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

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !itemDesc.trim() || itemQty <= 0 || itemPrice <= 0) return;

    const subtotal = itemQty * itemPrice;
    const totalPrice = subtotal + (shippingFee || 0);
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
    setPayAmount(0);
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
              onClick={() => setIsAddOpen(true)}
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
                        <button
                          type="button"
                          onClick={() => setReceiptOrder(order)}
                          className="p-2 rounded-lg text-[#454745] hover:text-[#0066FF] hover:bg-[#EFF6FF] cursor-pointer transition-colors"
                          title="Lihat Kwitansi"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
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

      {/* Modal: Buat Pesanan Baru */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[#E2E5E8] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E5E8] mb-4">
              <h2 className="text-lg font-bold text-[#0E0F0C]">Buat Pesanan Demo</h2>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 rounded-full border border-[#E2E5E8] font-semibold cursor-pointer hover:bg-[#F5F6F7]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white font-bold cursor-pointer"
                >
                  Simpan Pesanan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Detail Order & Tambah Pembayaran */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 border border-[#E2E5E8] max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E5E8]">
              <div>
                <h2 className="text-lg font-bold text-[#0E0F0C]">
                  {selectedOrder.orderNumber}
                </h2>
                <p className="text-xs text-[#454745]">
                  {selectedOrder.customer.name} · {selectedOrder.customer.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="p-1.5 rounded-lg text-[#454745] hover:bg-[#F5F6F7] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Status Switcher */}
            <div>
              <div className="text-xs font-semibold text-[#454745] mb-2">
                Status Produksi
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(["PENDING", "PRODUCTION", "READY", "COMPLETED", "CANCELLED"] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusChange(selectedOrder.id, st)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                        selectedOrder.status === st
                          ? "bg-[#0E0F0C] text-white"
                          : "bg-[#F5F6F7] text-[#454745] hover:text-[#0E0F0C]"
                      }`}
                    >
                      {ORDER_STATUS_LABELS[st]}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Payment Summary */}
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div className="p-3 rounded-xl bg-[#F5F6F7]">
                <div className="text-xs text-[#454745]">Total</div>
                <div className="font-bold text-[#0E0F0C] mt-0.5">
                  {formatRupiah(selectedOrder.totalPrice)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#F5F6F7]">
                <div className="text-xs text-[#454745]">Terbayar</div>
                <div className="font-bold text-[#0F766E] mt-0.5">
                  {formatRupiah(selectedOrder.paidAmount)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#F5F6F7]">
                <div className="text-xs text-[#454745]">Sisa</div>
                <div className="font-bold text-[#0E0F0C] mt-0.5">
                  {formatRupiah(selectedOrder.remainingAmount)}
                </div>
              </div>
            </div>

            {/* Add Payment Form */}
            {selectedOrder.remainingAmount > 0 && (
              <form
                onSubmit={handleAddPayment}
                className="p-4 rounded-xl bg-[#F5F6F7] space-y-3"
              >
                <div className="text-xs font-bold text-[#0E0F0C]">
                  Catat Cicilan / Pelunasan
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-sm">
                  <input
                    type="number"
                    min={1}
                    max={selectedOrder.remainingAmount}
                    required
                    value={payAmount || ""}
                    onChange={(e) => setPayAmount(Number(e.target.value))}
                    placeholder="Nominal"
                    className="px-3 py-2 rounded-xl border border-[#E2E5E8] bg-white focus:outline-none focus:border-[#0066FF]"
                  />
                  <select
                    value={payType}
                    onChange={(e) => setPayType(e.target.value as "DP" | "CICILAN" | "PELUNASAN")}
                    className="px-3 py-2 rounded-xl border border-[#E2E5E8] bg-white focus:outline-none focus:border-[#0066FF]"
                  >
                    <option value="CICILAN">Cicilan</option>
                    <option value="PELUNASAN">Pelunasan</option>
                    <option value="DP">DP</option>
                  </select>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-[#E2E5E8] bg-white focus:outline-none focus:border-[#0066FF]"
                  >
                    <option value="Transfer Bank">Transfer Bank</option>
                    <option value="QRIS">QRIS</option>
                    <option value="Tunai / Cash">Tunai / Cash</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors"
                >
                  Simpan Pembayaran
                </button>
              </form>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E5E8]">
              <button
                type="button"
                onClick={() => {
                  setReceiptOrder(selectedOrder);
                  setSelectedOrderId(null);
                }}
                className="px-4 py-2 rounded-full bg-[#0E0F0C] hover:bg-black text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>Buka Kwitansi &amp; Terbilang</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Kwitansi Demo (Tanpa TTD, Stempel, & No Rekening) */}
      {receiptOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[#E2E5E8] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E5E8]">
              <div>
                <div className="text-xs font-semibold text-[#0066FF]">KWITANSI DEMO</div>
                <h3 className="text-lg font-bold text-[#0E0F0C]">KonveksiHub</h3>
              </div>
              <button
                type="button"
                onClick={() => setReceiptOrder(null)}
                className="p-1.5 rounded-lg text-[#454745] hover:bg-[#F5F6F7] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#454745]">No. Order</span>
                <span className="font-bold text-[#0E0F0C]">{receiptOrder.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#454745]">Pelanggan</span>
                <span className="font-semibold text-[#0E0F0C]">{receiptOrder.customer.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#454745]">Pesanan</span>
                <span className="font-semibold text-[#0E0F0C]">
                  {receiptOrder.description} ({receiptOrder.quantity} {receiptOrder.unit})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#454745]">Sudah Dibayar</span>
                <span className="font-bold text-[#0F766E]">
                  {formatRupiah(receiptOrder.paidAmount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#454745]">Sisa Tagihan</span>
                <span className="font-bold text-[#0E0F0C]">
                  {receiptOrder.remainingAmount === 0
                    ? "Rp 0 (LUNAS)"
                    : formatRupiah(receiptOrder.remainingAmount)}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F5F6F7]">
              <div className="text-xs text-[#454745]">Terbilang Otomatis:</div>
              <div className="text-sm font-bold text-[#0E0F0C] mt-1">
                {receiptOrder.paidAmount > 0
                  ? `${numberToWords(receiptOrder.paidAmount)} Rupiah`
                  : "Nol Rupiah"}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2 rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Kwitansi</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
