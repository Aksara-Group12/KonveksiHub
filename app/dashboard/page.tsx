"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Package, DollarSign, Clock, CheckCircle, AlertCircle, Pencil, Trash2, Printer, ArrowLeft } from "lucide-react";
import { formatRupiah, formatDate } from "@/lib/utils";
import { ORDER_STATUS_LABELS, STATUS_COLORS } from "@/lib/company-config";
import AddOrderModal from "@/components/AddOrderModal";
import OrderDetailModal from "@/components/OrderDetailModal";
import EditOrderModal from "@/components/EditOrderModal";
import DateFilterBar, { DateFilterValue } from "@/components/DateFilterBar";
import ThemeToggle from "@/components/ThemeToggle";

interface Order {
  id: string;
  orderNumber: string;
  description: string;
  quantity: number;
  unit: string;
  totalPrice: number;
  shippingFee?: number;
  shippingFeeDescription?: string | null;
  paidAmount: number;
  remainingAmount: number;
  status: string;
  orderDate: string;
  items?: Array<{
    id: string;
    description: string;
    quantity: number;
    unit: string;
    pricePerUnit: number;
    subtotal: number;
  }>;
  customer: {
    name: string;
    phone: string;
  };
}

interface Summary {
  orders: {
    total: number;
    pending: number;
    production: number;
    ready: number;
    completed?: number;
  };
  finance: {
    totalRevenue: number;
    totalPaid: number;
    totalPending: number;
    periodRevenue?: number;
    todayRevenue: number;
  };
}

export default function Dashboard() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editingOrder, setEditingOrder] = useState<any | null>(null);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // State Filter Periode Tanggal
  const [dateFilter, setDateFilter] = useState<DateFilterValue>({
    type: "ALL",
    label: "Semua Waktu",
    startDate: null,
    endDate: null,
  });

  const fetchData = async (currentDateFilter = dateFilter) => {
    try {
      setIsFetching(true);
      setFetchError(null);
      const params = new URLSearchParams();
      if (currentDateFilter.startDate) params.set('startDate', currentDateFilter.startDate);
      if (currentDateFilter.endDate) params.set('endDate', currentDateFilter.endDate);

      const queryString = params.toString() ? `?${params.toString()}` : '';

      const [ordersRes, summaryRes] = await Promise.all([
        fetch(`/api/orders${queryString}`),
        fetch(`/api/summary${queryString}`),
      ]);

      const [ordersData, summaryData] = await Promise.all([
        ordersRes.json().catch(() => null),
        summaryRes.json().catch(() => null),
      ]);

      if (ordersRes.ok && Array.isArray(ordersData)) {
        setAllOrders(ordersData);
      } else {
        setAllOrders([]);
      }

      if (summaryRes.ok && summaryData?.finance && summaryData?.orders) {
        setSummary(summaryData);
      } else {
        setSummary(null);
      }

      if (!ordersRes.ok || !summaryRes.ok) {
        const msg =
          summaryData?.error ||
          ordersData?.error ||
          'Gagal memuat data dari server/database. Periksa koneksi database lalu coba lagi.';
        setFetchError(msg);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      setFetchError('Terjadi kesalahan saat mengambil data dari server.');
    } finally {
      setLoading(false);
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchData(dateFilter);
  }, [dateFilter]);

  const handleDeleteOrder = async (orderToDelete: Order) => {
    const confirmed = confirm(
      `APAKAH ANDA YAKIN ingin menghapus pesanan:\n` +
      `No: ${orderToDelete.orderNumber}\n` +
      `Pelanggan: ${orderToDelete.customer.name}\n` +
      `Produk: ${orderToDelete.description}\n\n` +
      `Semua riwayat pembayaran pesanan ini juga akan terhapus secara permanen.`
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/orders/${orderToDelete.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        if (selectedOrder?.id === orderToDelete.id) {
          setSelectedOrder(null);
        }
        fetchData();
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Gagal menghapus pesanan");
      }
    } catch (error) {
      console.error("Error deleting order:", error);
      alert("Terjadi kesalahan saat menghapus pesanan");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600 dark:text-slate-400">Memuat data...</p>
        </div>
      </div>
    );
  }

  // Label Dinamis untuk Kartu Pemasukan
  const getRevenueCardTitle = () => {
    switch (dateFilter.type) {
      case "TODAY":
        return "Bayar Hari Ini";
      case "THIS_MONTH":
        return "Pemasukan Bulan Ini";
      case "THIS_YEAR":
        return "Pemasukan Tahun Ini";
      case "SPECIFIC_MONTH":
        return `Pemasukan ${dateFilter.label}`;
      case "CUSTOM":
        return "Pemasukan Periode Kustom";
      case "ALL":
      default:
        return "Total Semua Pemasukan";
    }
  };

  const getRevenueCardSubtitle = () => {
    switch (dateFilter.type) {
      case "TODAY":
        return "Total uang masuk hari ini";
      case "THIS_MONTH":
        return `Total uang masuk periode bulan ini`;
      case "THIS_YEAR":
        return `Total uang masuk tahun berjalan`;
      case "SPECIFIC_MONTH":
        return `Total uang masuk bulan ${dateFilter.label}`;
      case "CUSTOM":
        return `Total uang masuk rentang tanggal terpilih`;
      case "ALL":
      default:
        return "Total keseluruhan pembayaran diterima";
    }
  };

  const displayRevenueAmount =
    dateFilter.type === "ALL"
      ? (summary?.finance?.periodRevenue ?? summary?.finance?.totalPaid ?? 0)
      : (summary?.finance?.periodRevenue ?? 0);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-3 sm:p-6 md:p-8 transition-colors duration-200">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              CV. AKSARA INOVATIF
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Sistem Manajemen Pesanan & Kwitansi
            </p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <Link
              href="/"
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Beranda</span>
            </Link>
            <ThemeToggle />
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex-1 sm:flex-initial bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <span>Buat Pesanan Baru</span>
            </button>
          </div>
        </div>

        {/* Error Banner */}
        {fetchError && (
          <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-800 dark:text-rose-300 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl flex flex-wrap items-center justify-between gap-2.5 text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>{fetchError}</span>
            </div>
            <button
              onClick={() => fetchData(dateFilter)}
              className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* Filter Periode Waktu */}
        <DateFilterBar
          value={dateFilter}
          onChange={(newFilter) => setDateFilter(newFilter)}
        />

        {/* Summary Cards - 2 Kolom di HP (2x2), 4 Kolom di Desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-6">
          {/* Card 1: Total Pesanan */}
          <div 
            onClick={() => setStatusFilter("ALL")}
            className={`p-3.5 sm:p-5 lg:p-6 rounded-xl border shadow-sm cursor-pointer transition-all flex flex-col justify-between ${
              statusFilter === "ALL" 
                ? "bg-blue-50/70 dark:bg-blue-950/40 border-blue-400 dark:border-blue-600 ring-2 ring-blue-500/20" 
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
            }`}
          >
            <div className="flex items-center justify-between mb-2 sm:mb-4">
              <h3 className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 truncate pr-1">
                {dateFilter.type === "ALL" ? "Total Pesanan" : "Pesanan Periode"}
              </h3>
              <div className="p-1.5 sm:p-2 rounded-lg bg-blue-50 dark:bg-blue-950/60 shrink-0">
                <Package className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <div>
              <p className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white truncate">
                {summary?.orders?.total || 0}
              </p>
              <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1 truncate">
                {dateFilter.type === "ALL" ? "Klik lihat semua" : dateFilter.label}
              </p>
            </div>
          </div>

          {/* Card 2: Belum Lunas */}
          <div 
            onClick={() => setStatusFilter("UNPAID")}
            className={`p-3.5 sm:p-5 lg:p-6 rounded-xl border shadow-sm cursor-pointer transition-all flex flex-col justify-between ${
              statusFilter === "UNPAID" 
                ? "bg-amber-50/70 dark:bg-amber-950/40 border-amber-400 dark:border-amber-600 ring-2 ring-amber-500/30" 
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
            }`}
          >
            <div className="flex items-center justify-between mb-2 sm:mb-4">
              <h3 className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 truncate pr-1">
                Belum Lunas (Sisa)
              </h3>
              <div className="p-1.5 sm:p-2 rounded-lg bg-amber-50 dark:bg-amber-950/60 shrink-0">
                <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
            <div>
              <p className="text-base sm:text-xl lg:text-2xl font-extrabold text-amber-600 dark:text-amber-400 truncate">
                {formatRupiah(summary?.finance?.totalPending || 0)}
              </p>
              <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1 truncate">
                <span className="font-semibold text-amber-700 dark:text-amber-300">
                  {allOrders.filter(o => o.remainingAmount > 0).length} pesanan
                </span> belum lunas
              </p>
            </div>
          </div>

          {/* Card 3: Siap Diambil */}
          <div 
            onClick={() => setStatusFilter("READY")}
            className={`p-3.5 sm:p-5 lg:p-6 rounded-xl border shadow-sm cursor-pointer transition-all flex flex-col justify-between ${
              statusFilter === "READY" 
                ? "bg-green-50/50 dark:bg-emerald-950/40 border-green-400 dark:border-emerald-600 ring-2 ring-green-500/20" 
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
            }`}
          >
            <div className="flex items-center justify-between mb-2 sm:mb-4">
              <h3 className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 truncate pr-1">
                Siap Diambil
              </h3>
              <div className="p-1.5 sm:p-2 rounded-lg bg-green-50 dark:bg-emerald-950/60 shrink-0">
                <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 dark:text-emerald-400" />
              </div>
            </div>
            <div>
              <p className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-green-600 dark:text-emerald-400 truncate">
                {summary?.orders?.ready || 0}
              </p>
              <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1 truncate">
                Siap kirim / ambil
              </p>
            </div>
          </div>

          {/* Card 4: Total Pemasukan */}
          <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-5 lg:p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:border-slate-300 dark:hover:border-slate-700 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2 sm:mb-4">
              <h3 className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 truncate pr-1">
                {getRevenueCardTitle()}
              </h3>
              <div className="p-1.5 sm:p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 shrink-0">
                <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
            <div>
              <p className="text-base sm:text-xl lg:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 truncate">
                {formatRupiah(displayRevenueAmount)}
              </p>
              <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1 truncate">
                {getRevenueCardSubtitle()}
              </p>
            </div>
          </div>
        </div>

        {/* Orders Table Container */}
        <div className={`bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-opacity duration-200 ${isFetching ? 'opacity-70' : 'opacity-100'}`}>
          {/* Header & Filter Tabs */}
          <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 space-y-3 sm:space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    {statusFilter === "ALL" && `Semua Pesanan (${allOrders.length})`}
                    {statusFilter === "UNPAID" && `Pesanan Belum Lunas (${allOrders.filter(o => o.remainingAmount > 0).length})`}
                    {statusFilter === "PAID" && `Pesanan Lunas (${allOrders.filter(o => o.remainingAmount <= 0).length})`}
                    {statusFilter === "ACTIVE" && `Pesanan Aktif (${allOrders.filter(o => o.status !== 'COMPLETED' && o.status !== 'CANCELLED').length})`}
                    {statusFilter === "READY" && `Pesanan Siap Diambil (${allOrders.filter(o => o.status === 'READY').length})`}
                    {statusFilter === "COMPLETED" && `Pesanan Selesai (${allOrders.filter(o => o.status === 'COMPLETED').length})`}
                    {statusFilter === "PENDING" && `Pesanan Menunggu (${allOrders.filter(o => o.status === 'PENDING').length})`}
                    {statusFilter === "PRODUCTION" && `Pesanan Produksi (${allOrders.filter(o => o.status === 'PRODUCTION').length})`}
                  </h2>
                  {dateFilter.type !== "ALL" && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                      {dateFilter.label}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  {statusFilter === "ALL" 
                    ? "Menampilkan keseluruhan pesanan berjalan & kwitansi pembayaran" 
                    : statusFilter === "UNPAID"
                    ? "Pesanan yang masih memiliki sisa tagihan yang harus dibayar"
                    : statusFilter === "PAID"
                    ? "Daftar pesanan yang pembayarannya sudah 100% lunas"
                    : statusFilter === "ACTIVE" 
                    ? "Pesanan yang sedang dikerjakan atau siap diambil" 
                    : `Menampilkan pesanan berstatus ${statusFilter}`}
                </p>
              </div>
            </div>

            {/* Filter Tabs - Swipeable di layar HP */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 -mx-1 px-1 sm:mx-0 sm:px-0 sm:flex-wrap">
              {[
                { key: "ALL", label: "Semua", count: allOrders.length },
                { 
                  key: "UNPAID", 
                  label: "⚠️ Belum Lunas", 
                  count: allOrders.filter(o => o.remainingAmount > 0).length,
                  highlight: "unpaid"
                },
                { 
                  key: "PAID", 
                  label: "✓ Lunas", 
                  count: allOrders.filter(o => o.remainingAmount <= 0).length,
                  highlight: "paid"
                },
                { 
                  key: "ACTIVE", 
                  label: "Aktif", 
                  count: allOrders.filter(o => o.status !== 'COMPLETED' && o.status !== 'CANCELLED').length 
                },
                { 
                  key: "READY", 
                  label: "Siap Diambil", 
                  count: allOrders.filter(o => o.status === 'READY').length 
                },
                { 
                  key: "PRODUCTION", 
                  label: "Produksi", 
                  count: allOrders.filter(o => o.status === 'PRODUCTION').length 
                },
                { 
                  key: "PENDING", 
                  label: "Pending", 
                  count: allOrders.filter(o => o.status === 'PENDING').length 
                },
                { 
                  key: "COMPLETED", 
                  label: "Selesai", 
                  count: allOrders.filter(o => o.status === 'COMPLETED').length 
                },
              ].map((tab) => {
                const isActive = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setStatusFilter(tab.key)}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                      isActive
                        ? tab.highlight === "unpaid"
                          ? "bg-amber-600 text-white shadow-sm"
                          : tab.highlight === "paid"
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "bg-slate-900 dark:bg-blue-600 text-white shadow-sm"
                        : tab.highlight === "unpaid"
                        ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 border border-amber-200 dark:border-amber-800"
                        : tab.highlight === "paid"
                        ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 border border-emerald-200 dark:border-emerald-800"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className={`px-1.5 py-0.2 rounded-full text-[11px] font-bold ${
                      isActive 
                        ? "bg-black/20 text-white" 
                        : tab.highlight === "unpaid"
                        ? "bg-amber-200 dark:bg-amber-900/70 text-amber-800 dark:text-amber-200"
                        : tab.highlight === "paid"
                        ? "bg-emerald-200 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-200"
                        : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                    }`}>
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {allOrders
              .filter((order) => {
                if (statusFilter === "ALL") return true;
                if (statusFilter === "UNPAID") return order.remainingAmount > 0;
                if (statusFilter === "PAID") return order.remainingAmount <= 0;
                if (statusFilter === "ACTIVE") return order.status !== "COMPLETED" && order.status !== "CANCELLED";
                return order.status === statusFilter;
              })
              .length === 0 ? (
              <div className="p-8 sm:p-12 text-center">
                <Package className="w-10 h-10 sm:w-12 sm:h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm">Tidak ada pesanan pada filter ini</p>
                {statusFilter !== "ALL" && (
                  <button
                    onClick={() => setStatusFilter("ALL")}
                    className="mt-3 text-xs sm:text-sm text-blue-600 dark:text-blue-400 hover:underline font-semibold cursor-pointer"
                  >
                    Tampilkan Semua Pesanan
                  </button>
                )}
              </div>
            ) : (
              allOrders
                .filter((order) => {
                  if (statusFilter === "ALL") return true;
                  if (statusFilter === "UNPAID") return order.remainingAmount > 0;
                  if (statusFilter === "PAID") return order.remainingAmount <= 0;
                  if (statusFilter === "ACTIVE") return order.status !== "COMPLETED" && order.status !== "CANCELLED";
                  return order.status === statusFilter;
                })
                .map((order) => (
                  <div
                    key={order.id}
                    onClick={() => setSelectedOrder(order)}
                    className="p-4 sm:p-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors group"
                  >
                    {/* Header Row: Kode Order, Status Badge, Belum Lunas Badge & Tanggal */}
                    <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-900/50">
                          {order.orderNumber}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[11px] sm:text-xs font-bold ${STATUS_COLORS[order.status as keyof typeof STATUS_COLORS]}`}>
                          {ORDER_STATUS_LABELS[order.status as keyof typeof ORDER_STATUS_LABELS]}
                        </span>
                        {order.remainingAmount > 0 ? (
                          <span className="px-2 py-0.5 rounded text-[11px] sm:text-xs font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50">
                            Belum Lunas
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[11px] sm:text-xs font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50">
                            Lunas
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded">
                        📅 {formatDate(new Date(order.orderDate))}
                      </span>
                    </div>

                    {/* Body: Nama Customer & Produk */}
                    <div className="mb-2.5">
                      <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white mb-0.5">
                        {order.customer.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                        {order.items && order.items.length > 1
                          ? order.items
                              .map((item) => `${item.description} (${item.quantity} ${item.unit})`)
                              .join(" • ")
                          : `${order.description} - ${order.quantity} ${order.unit}`}
                      </p>
                    </div>

                    {/* Bottom Row: Keuangan & Tombol Aksi Cepat */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
                        <span className="text-slate-500 dark:text-slate-400">
                          Total: <span className="font-bold text-slate-900 dark:text-slate-100">{formatRupiah(order.totalPrice)}</span>
                        </span>
                        {order.remainingAmount > 0 ? (
                          <span className="text-amber-700 dark:text-amber-400 font-medium">
                            Sisa: <span className="font-extrabold text-amber-800 dark:text-amber-300">{formatRupiah(order.remainingAmount)}</span>
                          </span>
                        ) : (
                          <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                            ✓ Lunas ({formatRupiah(order.paidAmount)})
                          </span>
                        )}
                      </div>

                      {/* Quick Action Buttons (Touch-friendly di HP) */}
                      <div 
                        className="flex items-center gap-1.5 self-end sm:self-auto"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => window.open(`/receipts/${order.id}`, '_blank')}
                          className="px-2.5 py-1.5 sm:p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 rounded-lg text-xs font-semibold flex items-center gap-1 border border-emerald-200 dark:border-emerald-800 cursor-pointer shadow-xs"
                          title="Cetak Nota Pesanan"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span className="sm:hidden">Nota</span>
                        </button>
                        <button
                          onClick={() => setEditingOrder(order)}
                          className="px-2.5 py-1.5 sm:p-2 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 rounded-lg text-xs font-semibold flex items-center gap-1 border border-blue-200 dark:border-blue-800 cursor-pointer shadow-xs"
                          title="Edit Pesanan"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span className="sm:hidden">Edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteOrder(order)}
                          className="px-2.5 py-1.5 sm:p-2 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 rounded-lg text-xs font-semibold flex items-center gap-1 border border-rose-200 dark:border-rose-800 cursor-pointer shadow-xs"
                          title="Hapus Pesanan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span className="sm:hidden">Hapus</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <AddOrderModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={fetchData}
      />

      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onSuccess={fetchData}
        />
      )}

      {editingOrder && (
        <EditOrderModal
          isOpen={!!editingOrder}
          order={editingOrder}
          onClose={() => setEditingOrder(null)}
          onSuccess={() => {
            fetchData();
            if (selectedOrder?.id === editingOrder.id) {
              setSelectedOrder(null);
            }
          }}
        />
      )}
    </div>
  );
}
