"use client";
import { useState } from "react";
import { X } from "lucide-react";
import { formatRupiah, cleanText } from "@/lib/utils";
import {
  COMPANY_INFO,
  CUSTOM_PAYMENT_METHOD_ID,
  PAYMENT_METHOD_PRESETS,
  PAYMENT_TYPE_LABELS,
  RECEIVER_PRESETS,
  SIGNATURE_OPTIONS,
  SignatureType,
} from "@/lib/company-config";

interface Order {
  id: string;
  orderNumber: string;
  totalPrice: number;
  paidAmount: number;
  remainingAmount: number;
  customer: {
    name: string;
  };
}

interface AddPaymentModalProps {
  order: Order;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddPaymentModal({ order, onClose, onSuccess }: AddPaymentModalProps) {
  const [amount, setAmount] = useState(order.remainingAmount.toString());
  const [paymentType, setPaymentType] = useState<"DP" | "CICILAN" | "PELUNASAN">(
    order.paidAmount === 0 ? "DP" : order.remainingAmount <= parseFloat(amount) ? "PELUNASAN" : "CICILAN"
  );
  const [selectedMethodId, setSelectedMethodId] = useState(PAYMENT_METHOD_PRESETS[0]?.id || CUSTOM_PAYMENT_METHOD_ID);
  const [customPaymentMethod, setCustomPaymentMethod] = useState("");
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedReceiverId, setSelectedReceiverId] = useState(RECEIVER_PRESETS[0].id);
  const [signatureType, setSignatureType] = useState<SignatureType>(RECEIVER_PRESETS[0].defaultSignatureType);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReceiverChange = (nextId: string) => {
    setSelectedReceiverId(nextId);
    const preset = RECEIVER_PRESETS.find((p) => p.id === nextId);
    if (preset) {
      setSignatureType(preset.defaultSignatureType);
    }
  };

  const handleAmountChange = (value: string) => {
    setAmount(value);
    const numAmount = parseFloat(value) || 0;

    if (order.paidAmount === 0 && numAmount < order.totalPrice) {
      setPaymentType("DP");
    } else if (numAmount >= order.remainingAmount) {
      setPaymentType("PELUNASAN");
    } else {
      setPaymentType("CICILAN");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const numAmount = parseFloat(amount);
    if (numAmount <= 0 || numAmount > order.remainingAmount) {
      alert(`Jumlah pembayaran harus antara Rp 1 dan ${formatRupiah(order.remainingAmount)}`);
      setLoading(false);
      return;
    }

    const selectedPreset = PAYMENT_METHOD_PRESETS.find((p) => p.id === selectedMethodId);
    const isCustom = selectedMethodId === CUSTOM_PAYMENT_METHOD_ID;
    const cleanedCustomMethod = cleanText(customPaymentMethod);

    if (isCustom && !cleanedCustomMethod) {
      alert('Masukkan metode pembayaran terlebih dahulu');
      setLoading(false);
      return;
    }

    const receiverPreset = RECEIVER_PRESETS.find((p) => p.id === selectedReceiverId);
    const resolvedReceiver = receiverPreset?.name || COMPANY_INFO.defaultReceiverName;

    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          amount: numAmount,
          paymentType,
          paymentMethod: isCustom ? cleanedCustomMethod : selectedPreset?.paymentMethod,
          accountNumber: isCustom ? null : selectedPreset?.accountNumber,
          accountName: isCustom ? null : selectedPreset?.accountName,
          bankName: isCustom ? null : selectedPreset?.bankName,
          paymentDate,
          notes: cleanText(notes, true) || null,
          receivedBy: resolvedReceiver,
          signatureType,
          signatureData: null,
        }),
      });

      if (res.ok) {
        const payment = await res.json();
        // Open receipt in new tab
        window.open(`/receipts/${payment.id}`, '_blank');
        onSuccess();
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || 'Gagal mencatat pembayaran');
      }
    } catch (error) {
      console.error('Error creating payment:', error);
      alert('Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  const selectedPreset = PAYMENT_METHOD_PRESETS.find((p) => p.id === selectedMethodId);

  return (
    <div 
      className="fixed inset-0 bg-black/40 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center z-[60] p-4 overflow-y-auto transition-all"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl max-w-md w-full max-h-[90vh] flex flex-col overflow-hidden my-auto">
        <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between shrink-0">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Terima Pembayaran</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Order Info */}
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 rounded-lg space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Pesanan:</span>
              <span className="font-medium text-slate-900 dark:text-white">{order.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Customer:</span>
              <span className="font-medium text-slate-900 dark:text-white">{order.customer.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Total:</span>
              <span className="font-medium text-slate-900 dark:text-white">{formatRupiah(order.totalPrice)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">Sudah Dibayar:</span>
              <span className="font-medium text-green-600 dark:text-emerald-400">{formatRupiah(order.paidAmount)}</span>
            </div>
            <div className="flex justify-between text-base pt-1 border-t border-slate-200 dark:border-slate-700">
              <span className="text-slate-900 dark:text-white font-medium">Sisa:</span>
              <span className="font-bold text-orange-600 dark:text-amber-400">{formatRupiah(order.remainingAmount)}</span>
            </div>
          </div>

          {/* Amount */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Jumlah Bayar <span className="text-red-500">*</span>
              </label>
              {order.remainingAmount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setAmount(order.remainingAmount.toString());
                    setPaymentType("PELUNASAN");
                  }}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium cursor-pointer"
                >
                  Bayar Lunas ({formatRupiah(order.remainingAmount)})
                </button>
              )}
            </div>
            <input
              type="number"
              value={amount}
              onChange={(e) => handleAmountChange(e.target.value)}
              min="1"
              step="0.01"
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 dark:text-slate-100"
              required
            />
          </div>

          {/* Payment Type */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Tipe Pembayaran
            </label>
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={paymentType === "DP"}
                  onChange={() => setPaymentType("DP")}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-sm text-slate-700 dark:text-slate-300">{PAYMENT_TYPE_LABELS.DP}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={paymentType === "CICILAN"}
                  onChange={() => setPaymentType("CICILAN")}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-sm text-slate-700 dark:text-slate-300">{PAYMENT_TYPE_LABELS.CICILAN}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={paymentType === "PELUNASAN"}
                  onChange={() => setPaymentType("PELUNASAN")}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-sm text-slate-700 dark:text-slate-300">{PAYMENT_TYPE_LABELS.PELUNASAN}</span>
              </label>
            </div>
          </div>

          {/* Payment Method Dropdown */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Metode Pembayaran <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedMethodId}
              onChange={(e) => setSelectedMethodId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800"
              required
            >
              {PAYMENT_METHOD_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
              <option value={CUSTOM_PAYMENT_METHOD_ID}>
                Lainnya (Input Manual)...
              </option>
            </select>

            {selectedMethodId === CUSTOM_PAYMENT_METHOD_ID ? (
              <input
                type="text"
                value={customPaymentMethod}
                onChange={(e) => setCustomPaymentMethod(e.target.value)}
                onBlur={() => setCustomPaymentMethod((v) => cleanText(v))}
                placeholder="Contoh: Transfer Mandiri - 123456789 A.N Aksara Inovatif"
                className="mt-2 w-full px-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                required
              />
            ) : selectedPreset?.accountNumber ? (
              <div className="mt-2 p-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
                <div className="font-semibold text-slate-800 dark:text-slate-200">{selectedPreset.paymentMethod}</div>
                <div>No. Rek: <span className="font-mono font-medium text-slate-900 dark:text-slate-100">{selectedPreset.accountNumber}</span></div>
                <div>{selectedPreset.accountName}</div>
              </div>
            ) : null}
          </div>

          {/* Payment Date */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Tanggal Pembayaran <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 dark:text-slate-100"
              required
            />
          </div>

          {/* Receiver & Signature */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Penerima
              </label>
              <select
                value={selectedReceiverId}
                onChange={(e) => handleReceiverChange(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800"
              >
                {RECEIVER_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Pilihan TTD
              </label>
              <select
                value={signatureType}
                onChange={(e) => setSignatureType(e.target.value as SignatureType)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800"
              >
                {SIGNATURE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Catatan
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onPaste={(e) => {
                e.preventDefault();
                const raw = e.clipboardData.getData("text");
                setNotes(cleanText(raw, true));
              }}
              onBlur={() => setNotes((v) => cleanText(v, true))}
              rows={2}
              placeholder="Catatan tambahan (opsional)"
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50 cursor-pointer shadow-sm font-medium"
            >
              {loading ? 'Menyimpan...' : 'Simpan & Cetak Kwitansi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
