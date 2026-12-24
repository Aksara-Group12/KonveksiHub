"use client";
import { useState, useEffect } from "react";
import { X, DollarSign, Printer, Pencil, Trash2, Calendar, Phone, MapPin, Package, FileText } from "lucide-react";
import { formatRupiah, formatDate } from "@/lib/utils";
import {
  ORDER_STATUS_LABELS,
  STATUS_COLORS,
  PAYMENT_TYPE_LABELS,
  PAYMENT_METHOD_PRESETS,
  CUSTOM_PAYMENT_METHOD_ID,
  findMatchingPaymentPresetId,
  formatPaymentMethodDisplay,
} from "@/lib/company-config";
import AddPaymentModal from "@/components/AddPaymentModal";
import EditOrderModal from "@/components/EditOrderModal";

interface Order {
  id: string;
  orderNumber: string;
  description: string;
  quantity: number;
  unit: string;
  pricePerUnit?: number;
  shippingFee?: number;
  shippingFeeDescription?: string | null;
  totalPrice: number;
  paidAmount: number;
  remainingAmount: number;
  status: string;
  orderDate: string;
  customer: {
    name: string;
    phone?: string;
    address?: string;
  };
}

interface OrderDetail extends Order {
  pricePerUnit: number;
  specifications?: string;
  notes?: string;
  dueDate?: string;
  completedDate?: string;
  items?: Array<{
    id: string;
    description: string;
    quantity: number;
    unit: string;
    pricePerUnit: number;
    subtotal: number;
  }>;
  payments: Array<{
    id: string;
    receiptNumber: string;
    amount: number;
    paymentType: string;
    paymentMethod: string;
    accountNumber?: string | null;
    accountName?: string | null;
    bankName?: string | null;
    paymentDate: string;
    receivedBy?: string | null;
    notes?: string | null;
  }>;
}

interface OrderDetailModalProps {
  order: Order;
  onClose: () => void;
  onSuccess: () => void;
}

export default function OrderDetailModal({ order, onClose, onSuccess }: OrderDetailModalProps) {
  const [orderDetail, setOrderDetail] = useState<OrderDetail | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingPaymentId, setUpdatingPaymentId] = useState<string | null>(null);

  // State untuk edit pembayaran
  const [editingPaymentId, setEditingPaymentId] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState("");
  const [editPaymentType, setEditPaymentType] = useState<"DP" | "CICILAN" | "PELUNASAN">("DP");
  const [editPaymentDate, setEditPaymentDate] = useState("");
  const [editReceivedBy, setEditReceivedBy] = useState("Firzy Afriyan");
  const [isSavingPayment, setIsSavingPayment] = useState(false);

  useEffect(() => {
    fetchOrderDetail();
  }, [order.id]);

  const fetchOrderDetail = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/orders/${order.id}`);
      const data = await res.json();
      setOrderDetail(data);
    } catch (error) {
      console.error('Error fetching order detail:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: order.id,
          status: newStatus,
        }),
      });

      if (res.ok) {
        fetchOrderDetail();
        onSuccess();
      } else {
        alert('Gagal mengubah status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Terjadi kesalahan');
    }
  };

  const handleDeleteOrder = async () => {
    if (!orderDetail) return;

    const message = `APAKAH ANDA YAKIN ingin menghapus pesanan:\n` +
      `No: ${orderDetail.orderNumber}\n` +
      `Pelanggan: ${orderDetail.customer.name}\n` +
      `Produk: ${orderDetail.description}\n\n` +
      `Perhatian: Semua riwayat pembayaran pesanan ini juga akan ikut terhapus secara permanen.`;

    if (!confirm(message)) return;

    try {
      setIsDeleting(true);
      const res = await fetch(`/api/orders/${orderDetail.id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        onSuccess();
        onClose();
      } else {
        const errorData = await res.json().catch(() => ({}));
        alert(errorData.error || 'Gagal menghapus pesanan');
      }
    } catch (error) {
      console.error('Error deleting order:', error);
      alert('Terjadi kesalahan saat menghapus pesanan');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeletePayment = async (paymentId: string, receiptNo: string, amount: number) => {
    const message = `Yakin ingin menghapus pembayaran Kwitansi No. ${receiptNo} sebesar ${formatRupiah(amount)}?`;
    if (!confirm(message)) return;

    try {
      const res = await fetch(`/api/payments/${paymentId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        await fetchOrderDetail();
        onSuccess();
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || 'Gagal menghapus pembayaran');
      }
    } catch (error) {
      console.error('Error deleting payment:', error);
      alert('Terjadi kesalahan saat menghapus pembayaran');
    }
  };

  const handleStartEditPayment = (p: OrderDetail['payments'][number]) => {
    setEditingPaymentId(p.id);
    setEditAmount(p.amount.toString());
    setEditPaymentType((p.paymentType as "DP" | "CICILAN" | "PELUNASAN") || "DP");
    const dateStr = p.paymentDate ? new Date(p.paymentDate).toISOString().split('T')[0] : "";
    setEditPaymentDate(dateStr);
    setEditReceivedBy(p.receivedBy || "Firzy Afriyan");
  };

  const handleCancelEditPayment = () => {
    setEditingPaymentId(null);
  };

  const handleSaveEditPayment = async (paymentId: string) => {
    const parsedAmount = parseFloat(editAmount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      alert("Jumlah pembayaran harus lebih dari 0");
      return;
    }

    try {
      setIsSavingPayment(true);
      const res = await fetch(`/api/payments/${paymentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parsedAmount,
          paymentType: editPaymentType,
          paymentDate: editPaymentDate || new Date().toISOString(),
          receivedBy: editReceivedBy.trim(),
        }),
      });

      if (res.ok) {
        setEditingPaymentId(null);
        await fetchOrderDetail();
        onSuccess();
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Gagal memperbarui pembayaran");
      }
    } catch (error) {
      console.error("Error updating payment:", error);
      alert("Terjadi kesalahan saat memperbarui pembayaran");
    } finally {
      setIsSavingPayment(false);
    }
  };

  const handleUpdatePaymentMethod = async (
    payment: OrderDetail['payments'][number],
    nextPresetId: string
  ) => {
    let payload: {
      paymentMethod: string;
      accountNumber: string | null;
      accountName: string | null;
      bankName: string | null;
    };

    if (nextPresetId === CUSTOM_PAYMENT_METHOD_ID) {
      const currentDisplay = formatPaymentMethodDisplay(payment);
      const custom = prompt('Masukkan metode pembayaran:', currentDisplay);
      if (!custom || !custom.trim()) return;
      payload = {
        paymentMethod: custom.trim(),
        accountNumber: null,
        accountName: null,
        bankName: null,
      };
    } else {
      const preset = PAYMENT_METHOD_PRESETS.find((p) => p.id === nextPresetId);
      if (!preset) return;
      payload = {
        paymentMethod: preset.paymentMethod,
        accountNumber: preset.accountNumber,
        accountName: preset.accountName,
        bankName: preset.bankName,
      };
    }

    try {
      setUpdatingPaymentId(payment.id);
      const res = await fetch(`/api/payments/${payment.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        fetchOrderDetail();
        onSuccess();
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || 'Gagal mengubah metode pembayaran');
      }
    } catch (error) {
      console.error('Error updating payment method:', error);
      alert('Terjadi kesalahan saat mengubah metode pembayaran');
    } finally {
      setUpdatingPaymentId(null);
    }
  };

  const handlePaymentSuccess = () => {
    fetchOrderDetail();
    onSuccess();
    setIsPaymentModalOpen(false);
  };

  const handleEditSuccess = () => {
    fetchOrderDetail();
    onSuccess();
    setIsEditModalOpen(false);
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/40 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white dark:bg-slate-900 rounded-xl p-8 shadow-xl flex items-center gap-3 border border-slate-200 dark:border-slate-800">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          <span className="text-slate-700 dark:text-slate-300 text-sm font-medium">Memuat detail pesanan...</span>
        </div>
      </div>
    );
  }

  if (!orderDetail) return null;

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/40 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4 transition-all"
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl max-w-3xl w-full max-h-[92vh] sm:max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800">
          {/* Header - Responsif di HP & Desktop */}
          <div className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 z-10 shadow-xs">
            <div className="flex items-center justify-between w-full sm:w-auto">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">Detail Pesanan</h2>
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/50">
                    {orderDetail.orderNumber}
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Dibuat: {formatDate(new Date(orderDetail.orderDate))}
                </p>
              </div>
              <button
                onClick={onClose}
                className="sm:hidden p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <button
                onClick={() => window.open(`/receipts/${orderDetail.id}`, '_blank')}
                className="flex-1 sm:flex-initial justify-center px-2.5 sm:px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                title="Cetak Nota Pesanan"
              >
                <Printer className="w-4 h-4 shrink-0" />
                <span>Cetak Nota</span>
              </button>

              <button
                onClick={() => setIsEditModalOpen(true)}
                className="px-2.5 sm:px-3 py-1.5 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Edit Pesanan"
              >
                <Pencil className="w-4 h-4 shrink-0" />
                <span>Edit</span>
              </button>

              <button
                onClick={handleDeleteOrder}
                disabled={isDeleting}
                className="px-2.5 sm:px-3 py-1.5 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                title="Hapus Pesanan"
              >
                <Trash2 className="w-4 h-4 shrink-0" />
                <span>Hapus</span>
              </button>

              <button
                onClick={onClose}
                className="hidden sm:inline-flex p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors ml-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
            {/* Customer Info */}
            <div>
              <h3 className="font-semibold mb-3 text-sm uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Informasi Pelanggan
              </h3>
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 dark:text-slate-400 text-sm">Nama:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{orderDetail.customer.name}</span>
                </div>
                {orderDetail.customer.phone && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400 text-sm">No. Telepon / WA:</span>
                    <span className="font-medium text-slate-900 dark:text-white flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {orderDetail.customer.phone}
                    </span>
                  </div>
                )}
                {orderDetail.customer.address && (
                  <div className="flex justify-between items-start pt-1 border-t border-slate-200 dark:border-slate-700">
                    <span className="text-slate-500 dark:text-slate-400 text-sm">Alamat:</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200 text-sm text-right max-w-sm">
                      {orderDetail.customer.address}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Order Info */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Detail Pesanan
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Status:</span>
                  <select
                    value={orderDetail.status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${STATUS_COLORS[orderDetail.status as keyof typeof STATUS_COLORS]}`}
                  >
                    <option value="PENDING">{ORDER_STATUS_LABELS.PENDING}</option>
                    <option value="PRODUCTION">{ORDER_STATUS_LABELS.PRODUCTION}</option>
                    <option value="READY">{ORDER_STATUS_LABELS.READY}</option>
                    <option value="COMPLETED">{ORDER_STATUS_LABELS.COMPLETED}</option>
                    <option value="CANCELLED">{ORDER_STATUS_LABELS.CANCELLED}</option>
                  </select>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5">
                {orderDetail.items && orderDetail.items.length > 1 ? (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Daftar Item ({orderDetail.items.length} Item)
                    </div>
                    <div className="divide-y divide-slate-200 dark:divide-slate-700 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                      {orderDetail.items.map((item, idx) => (
                        <div key={item.id || idx} className="p-2.5 flex items-center justify-between gap-3 text-sm">
                          <div>
                            <div className="font-semibold text-slate-900 dark:text-white">
                              {idx + 1}. {item.description}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {item.quantity} {item.unit} × {formatRupiah(item.pricePerUnit)}
                            </div>
                          </div>
                          <div className="font-semibold text-slate-900 dark:text-white shrink-0">
                            {formatRupiah(item.subtotal)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 dark:text-slate-400 text-sm">Produk / Deskripsi:</span>
                      <span className="font-semibold text-slate-900 dark:text-white">{orderDetail.description}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 dark:text-slate-400 text-sm">Jumlah (Qty):</span>
                      <span className="font-medium text-slate-900 dark:text-white">{orderDetail.quantity} {orderDetail.unit}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 dark:text-slate-400 text-sm">Harga per Satuan:</span>
                      <span className="font-medium text-slate-900 dark:text-white">{formatRupiah(orderDetail.pricePerUnit)}</span>
                    </div>
                  </>
                )}

                {orderDetail.shippingFee !== undefined && Number(orderDetail.shippingFee) > 0 && (
                  <div className="flex justify-between items-center text-sm pt-2 border-t border-slate-200 dark:border-slate-700">
                    <span className="text-slate-600 dark:text-slate-400">
                      {orderDetail.shippingFeeDescription || "Biaya Tambahan / Ongkos Kirim"}:
                    </span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      + {formatRupiah(orderDetail.shippingFee)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-700">
                  <span className="text-slate-900 dark:text-white font-semibold text-base">Total Tagihan:</span>
                  <span className="font-bold text-slate-900 dark:text-white text-lg">{formatRupiah(orderDetail.totalPrice)}</span>
                </div>

                {orderDetail.dueDate && (
                  <div className="flex justify-between items-center pt-1 text-sm border-t border-slate-200 dark:border-slate-700">
                    <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Target Selesai (Due Date):
                    </span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {formatDate(new Date(orderDetail.dueDate))}
                    </span>
                  </div>
                )}

                {orderDetail.specifications && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                    <span className="text-slate-500 dark:text-slate-400 block text-xs font-semibold mb-1 uppercase tracking-wide">
                      Spesifikasi:
                    </span>
                    <p className="text-slate-800 dark:text-slate-200 text-sm bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 whitespace-pre-wrap">
                      {orderDetail.specifications}
                    </p>
                  </div>
                )}

                {orderDetail.notes && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                    <span className="text-slate-500 dark:text-slate-400 block text-xs font-semibold mb-1 uppercase tracking-wide">
                      Catatan:
                    </span>
                    <p className="text-slate-800 dark:text-slate-200 text-sm bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 whitespace-pre-wrap">
                      {orderDetail.notes}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Payment Info */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Status Pembayaran
                </h3>
                {orderDetail.remainingAmount > 0 && (
                  <button
                    onClick={() => setIsPaymentModalOpen(true)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <DollarSign className="w-4 h-4" />
                    Terima Pembayaran
                  </button>
                )}
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 dark:text-slate-400 text-sm">Sudah Dibayar:</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{formatRupiah(orderDetail.paidAmount)}</span>
                </div>
                <div className="flex justify-between items-center text-base pt-2 border-t border-slate-200 dark:border-slate-700">
                  <span className="text-slate-900 dark:text-white font-semibold">Sisa Tagihan:</span>
                  <span className={`font-bold text-lg ${orderDetail.remainingAmount > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                    {orderDetail.remainingAmount > 0 ? formatRupiah(orderDetail.remainingAmount) : "Lunas (Rp 0)"}
                  </span>
                </div>
              </div>

              {/* Payment History */}
              <div className="mt-5">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    Riwayat Kwitansi / Pembayaran ({orderDetail.payments.length})
                  </h4>
                </div>

                {orderDetail.payments.length === 0 ? (
                  <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Pesanan ini belum memiliki pembayaran tercatat (Belum Dibayar).
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Anda tetap dapat mencetak Nota Pesanan resmi untuk ditagihkan atau diberikan ke pelanggan.
                      </p>
                    </div>
                    <button
                      onClick={() => window.open(`/receipts/${orderDetail.id}`, '_blank')}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shrink-0 transition-colors shadow-sm cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Cetak Nota Pesanan</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {orderDetail.payments.map((payment) => (
                      <div
                        key={payment.id}
                        className="border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 bg-white dark:bg-slate-800/80 hover:bg-slate-50/70 dark:hover:bg-slate-800 transition-all shadow-sm"
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                            No. {payment.receiptNumber}
                          </span>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => window.open(`/receipts/${payment.id}`, '_blank')}
                              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 px-2 py-1 rounded flex items-center gap-1 text-xs font-medium transition-colors cursor-pointer"
                              title="Cetak Kwitansi"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              Cetak
                            </button>

                            <button
                              onClick={() => handleStartEditPayment(payment)}
                              className="text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 px-2 py-1 rounded flex items-center gap-1 text-xs font-medium transition-colors cursor-pointer"
                              title="Edit Pembayaran (Nominal / Tanggal / Tipe)"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Edit
                            </button>

                            <button
                              onClick={() => handleDeletePayment(payment.id, payment.receiptNumber, payment.amount)}
                              className="text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-2 py-1 rounded flex items-center gap-1 text-xs font-medium transition-colors cursor-pointer"
                              title="Hapus Pembayaran Ini"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Hapus
                            </button>
                          </div>
                        </div>

                        {editingPaymentId === payment.id ? (
                          <div className="mt-3 p-3 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-lg space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-amber-900 dark:text-amber-200">
                                Edit Kwitansi No. {payment.receiptNumber}
                              </span>
                              <span className="text-[11px] text-slate-500">Atur sesuai kebutuhan</span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                  Nominal Bayar (Rp)
                                </label>
                                <input
                                  type="number"
                                  value={editAmount}
                                  onChange={(e) => setEditAmount(e.target.value)}
                                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                                  required
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                  Tipe Pembayaran
                                </label>
                                <select
                                  value={editPaymentType}
                                  onChange={(e) => setEditPaymentType(e.target.value as "DP" | "CICILAN" | "PELUNASAN")}
                                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                                >
                                  <option value="DP">DP (Down Payment)</option>
                                  <option value="CICILAN">Cicilan</option>
                                  <option value="PELUNASAN">Pelunasan</option>
                                </select>
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                  Tanggal Pembayaran
                                </label>
                                <input
                                  type="date"
                                  value={editPaymentDate}
                                  onChange={(e) => setEditPaymentDate(e.target.value)}
                                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                  Nama Penerima
                                </label>
                                <select
                                  value={editReceivedBy}
                                  onChange={(e) => setEditReceivedBy(e.target.value)}
                                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                                >
                                  <option value="Firzy Afriyan">Firzy Afriyan</option>
                                  <option value="Ahmad Robiul Syawaludin">Ahmad Robiul Syawaludin</option>
                                </select>
                              </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-1 border-t border-amber-200/60 dark:border-amber-900/30">
                              <button
                                type="button"
                                onClick={handleCancelEditPayment}
                                disabled={isSavingPayment}
                                className="px-3 py-1 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors"
                              >
                                Batal
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveEditPayment(payment.id)}
                                disabled={isSavingPayment}
                                className="px-3 py-1 text-xs font-semibold bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400 text-white rounded transition-colors cursor-pointer"
                              >
                                {isSavingPayment ? "Menyimpan..." : "Simpan Perubahan"}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-2">
                          <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1 flex-1 min-w-0">
                            <p className="font-medium text-slate-700 dark:text-slate-300">
                              {PAYMENT_TYPE_LABELS[payment.paymentType as keyof typeof PAYMENT_TYPE_LABELS] || payment.paymentType} • {formatPaymentMethodDisplay(payment)}
                            </p>
                            <div className="flex items-center gap-2">
                              <select
                                aria-label={`Ubah metode pembayaran kwitansi ${payment.receiptNumber}`}
                                value={findMatchingPaymentPresetId(payment)}
                                disabled={updatingPaymentId === payment.id}
                                onChange={(e) => handleUpdatePaymentMethod(payment, e.target.value)}
                                className="max-w-full px-2 py-1 text-xs border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              >
                                {PAYMENT_METHOD_PRESETS.map((preset) => (
                                  <option key={preset.id} value={preset.id}>
                                    {preset.label}
                                  </option>
                                ))}
                                <option value={CUSTOM_PAYMENT_METHOD_ID}>
                                  {findMatchingPaymentPresetId(payment) === CUSTOM_PAYMENT_METHOD_ID
                                    ? `Custom: ${formatPaymentMethodDisplay(payment)} (Ubah...)`
                                    : "Lainnya (Input Manual)..."}
                                </option>
                              </select>
                            </div>
                            <p>{formatDate(new Date(payment.paymentDate))}</p>
                          </div>
                          <span className="font-bold text-slate-900 dark:text-white text-base shrink-0">
                            {formatRupiah(payment.amount)}
                          </span>
                        </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-slate-50 dark:bg-slate-900 px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <button
              onClick={handleDeleteOrder}
              disabled={isDeleting}
              className="px-4 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Hapus Pesanan Ini
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
                Edit Pesanan
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-medium transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      </div>

      {isPaymentModalOpen && (
        <AddPaymentModal
          order={orderDetail}
          onClose={() => setIsPaymentModalOpen(false)}
          onSuccess={handlePaymentSuccess}
        />
      )}

      {isEditModalOpen && (
        <EditOrderModal
          isOpen={isEditModalOpen}
          order={orderDetail}
          onClose={() => setIsEditModalOpen(false)}
          onSuccess={handleEditSuccess}
        />
      )}
    </>
  );
}
