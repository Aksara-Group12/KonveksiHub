"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  CreditCard,
  DollarSign,
  Package,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
  X,
  AlertCircle,
} from "lucide-react";
import { formatRupiah, formatDate } from "@/lib/utils";
import { ORDER_STATUS_LABELS, STATUS_COLORS, UNIT_OPTIONS } from "@/lib/company-config";
import { numberToWords } from "@/lib/number-to-words";
import {
  DemoOrder,
  loadDemoOrders,
  saveDemoOrders,
  resetDemoOrders,
} from "@/lib/demo-storage";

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
      className="min-h-screen bg-slate-50 text-slate-900 p-3 sm:p-6 md:p-8"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Portfolio Demo Banner */}
        <div className="bg-slate-900 text-white px-4 py-3 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-500 text-slate-900 font-bold text-xs">
              MODE DEMO
            </span>
            <span className="text-neutral-200">
              Data tersimpan sementara di <code className="text-blue-400">localStorage</code> dan otomatis hilang saat Anda keluar dari tab/browser.
            </span>
          </div>
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Data Demo</span>
          </button>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              KonveksiHub <span className="text-blue-600">v2.0</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Demo Interaktif Sistem POS &amp; Manajemen Pesanan Konveksi
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 hover:bg-slate-100 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Beranda</span>
            </Link>
            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shadow-sm cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Pesanan Baru</span>
            </button>
          </div>
        </div>

        {/* Date Filter Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "ALL", label: "Semua Waktu" },
            { id: "TODAY", label: "Hari Ini" },
            { id: "7D", label: "7 Hari Terakhir" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setDateRange(f.id as "ALL" | "TODAY" | "7D")}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                dateRange === f.id
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200 text-slate-500 hover:text-slate-900"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          <div
            onClick={() => setStatusFilter("ALL")}
            className={`p-4 sm:p-5 rounded-2xl border cursor-pointer transition-all ${
              statusFilter === "ALL"
                ? "bg-blue-50 border-blue-500"
                : "bg-white border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs sm:text-sm font-medium text-slate-500">Total Pesanan</span>
              <Package className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{summary.total}</p>
            <p className="text-xs text-slate-500 mt-1">Klik lihat semua</p>
          </div>

          <div
            onClick={() => setStatusFilter("UNPAID")}
            className={`p-4 sm:p-5 rounded-2xl border cursor-pointer transition-all ${
              statusFilter === "UNPAID"
                ? "bg-amber-50 border-amber-400"
                : "bg-white border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs sm:text-sm font-medium text-slate-500">Belum Lunas</span>
              <AlertCircle className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-lg sm:text-2xl font-extrabold text-amber-700 truncate">
              {formatRupiah(summary.totalPending)}
            </p>
            <p className="text-xs text-slate-500 mt-1">{summary.unpaidCount} pesanan aktif</p>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl border bg-white border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs sm:text-sm font-medium text-slate-500">Sudah Terbayar</span>
              <CheckCircle className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-lg sm:text-2xl font-extrabold text-blue-600 truncate">
              {formatRupiah(summary.totalPaid)}
            </p>
            <p className="text-xs text-slate-500 mt-1">Total uang masuk</p>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl border bg-white border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs sm:text-sm font-medium text-slate-500">Total Omset</span>
              <DollarSign className="w-4 h-4 text-slate-900" />
            </div>
            <p className="text-lg sm:text-2xl font-extrabold text-slate-900 truncate">
              {formatRupiah(summary.totalRevenue)}
            </p>
            <p className="text-xs text-slate-500 mt-1">Nilai keseluruhan order</p>
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {["ALL", "PENDING", "PRODUCTION", "READY", "COMPLETED"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                statusFilter === st
                  ? "bg-blue-600 text-white"
                  : "bg-white border border-slate-200 text-slate-500 hover:text-slate-900"
              }`}
            >
              {st === "ALL" ? "Semua Status" : ORDER_STATUS_LABELS[st as keyof typeof ORDER_STATUS_LABELS]}
            </button>
          ))}
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {!loaded ? (
            <div className="p-10 text-center text-sm text-slate-500">Memuat data demo...</div>
          ) : filteredOrders.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Belum ada pesanan pada filter ini. Klik &ldquo;Buat Pesanan Baru&rdquo; untuk mencoba.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-3.5 px-4">Order</th>
                    <th className="py-3.5 px-4">Pelanggan</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Total</th>
                    <th className="py-3.5 px-4">Sisa Tagihan</th>
                    <th className="py-3.5 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      onClick={() => {
                        setSelectedOrderId(order.id);
                        setPayAmount(order.remainingAmount);
                      }}
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{order.orderNumber}</div>
                        <div className="text-xs text-slate-500">
                          {order.description} ({order.quantity} {order.unit})
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-900">{order.customer.name}</div>
                        <div className="text-xs text-slate-500">{formatDate(new Date(order.orderDate))}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                            STATUS_COLORS[order.status]
                          }`}
                        >
                          {ORDER_STATUS_LABELS[order.status]}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {formatRupiah(order.totalPrice)}
                      </td>
                      <td className="py-3.5 px-4 font-bold">
                        {order.remainingAmount === 0 ? (
                          <span className="text-blue-600">Lunas</span>
                        ) : (
                          <span className="text-amber-700">{formatRupiah(order.remainingAmount)}</span>
                        )}
                      </td>
                      <td
                        className="py-3.5 px-4 text-right space-x-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => setReceiptOrder(order)}
                          className="p-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer transition-colors"
                          title="Lihat Kwitansi"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteOrder(order.id)}
                          className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer transition-colors"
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
      </div>

      {/* Modal: Buat Pesanan Baru */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h2 className="text-lg font-extrabold text-slate-900">Buat Pesanan Demo</h2>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    Nama Pelanggan *
                  </label>
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Contoh: BEM Teknik"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    No. WhatsApp
                  </label>
                  <input
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="08xx-xxxx-xxxx"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Nama Produk / Pesanan *
                </label>
                <input
                  required
                  value={itemDesc}
                  onChange={(e) => setItemDesc(e.target.value)}
                  placeholder="Contoh: Kaos Sablon Cotton Combed 30s"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Jumlah</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={itemQty}
                    onChange={(e) => setItemQty(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Satuan</label>
                  <select
                    value={itemUnit}
                    onChange={(e) => setItemUnit(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:outline-none focus:border-blue-500"
                  >
                    {UNIT_OPTIONS.map((u) => (
                      <option key={u.value} value={u.value}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Harga/Unit</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={itemPrice}
                    onChange={(e) => setItemPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Ongkir (Rp)</label>
                  <input
                    type="number"
                    min={0}
                    value={shippingFee}
                    onChange={(e) => setShippingFee(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">DP Awal (Rp)</label>
                  <input
                    type="number"
                    min={0}
                    value={initialDp}
                    onChange={(e) => setInitialDp(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Metode</label>
                  <select
                    value={dpMethod}
                    onChange={(e) => setDpMethod(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="Transfer Bank">Transfer Bank</option>
                    <option value="QRIS">QRIS</option>
                    <option value="Tunai / Cash">Tunai / Cash</option>
                  </select>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-500">Total Tagihan</span>
                <span className="text-base font-extrabold text-slate-900">
                  {formatRupiah(itemQty * itemPrice + (shippingFee || 0))}
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer"
                >
                  Simpan ke Demo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Detail Order & Tambah Pembayaran */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  {selectedOrder.orderNumber}
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedOrder.customer.name} Â· {selectedOrder.customer.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Status Switcher */}
            <div>
              <div className="text-xs font-semibold text-slate-500 mb-2 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Status Produksi
              </div>
              <div className="flex flex-wrap gap-2">
                {(["PENDING", "PRODUCTION", "READY", "COMPLETED", "CANCELLED"] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusChange(selectedOrder.id, st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        selectedOrder.status === st
                          ? "bg-slate-900 text-white"
                          : "bg-slate-100 text-slate-500 hover:text-slate-900"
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
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Total</div>
                <div className="font-bold text-slate-900">{formatRupiah(selectedOrder.totalPrice)}</div>
              </div>
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-500/30">
                <div className="text-xs text-blue-700">Terbayar</div>
                <div className="font-bold text-blue-600">{formatRupiah(selectedOrder.paidAmount)}</div>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                <div className="text-xs text-amber-800">Sisa</div>
                <div className="font-bold text-amber-800">
                  {formatRupiah(selectedOrder.remainingAmount)}
                </div>
              </div>
            </div>

            {/* Add Payment Form */}
            {selectedOrder.remainingAmount > 0 && (
              <form
                onSubmit={handleAddPayment}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
              >
                <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-blue-600" /> Catat Cicilan / Pelunasan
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
                    className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                  <select
                    value={payType}
                    onChange={(e) => setPayType(e.target.value as "DP" | "CICILAN" | "PELUNASAN")}
                    className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="CICILAN">Cicilan</option>
                    <option value="PELUNASAN">Pelunasan</option>
                    <option value="DP">DP</option>
                  </select>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="Transfer Bank">Transfer Bank</option>
                    <option value="QRIS">QRIS</option>
                    <option value="Tunai / Cash">Tunai / Cash</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  Simpan Pembayaran
                </button>
              </form>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setReceiptOrder(selectedOrder);
                  setSelectedOrderId(null);
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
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
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <div className="text-xs font-semibold text-blue-600">KWITANSI DEMO</div>
                <h3 className="text-lg font-extrabold text-slate-900">KonveksiHub v2.0</h3>
              </div>
              <button
                type="button"
                onClick={() => setReceiptOrder(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">No. Order</span>
                <span className="font-bold">{receiptOrder.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pelanggan</span>
                <span className="font-semibold">{receiptOrder.customer.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pesanan</span>
                <span className="font-semibold">
                  {receiptOrder.description} ({receiptOrder.quantity} {receiptOrder.unit})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Sudah Dibayar</span>
                <span className="font-extrabold text-blue-600">
                  {formatRupiah(receiptOrder.paidAmount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Sisa Tagihan</span>
                <span className="font-bold">
                  {receiptOrder.remainingAmount === 0
                    ? "Rp 0 (LUNAS)"
                    : formatRupiah(receiptOrder.remainingAmount)}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">Terbilang Otomatis:</div>
              <div className="text-sm font-bold text-slate-900 mt-1">
                {receiptOrder.paidAmount > 0
                  ? `${numberToWords(receiptOrder.paidAmount)} Rupiah`
                  : "Nol Rupiah"}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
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

