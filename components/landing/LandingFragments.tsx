"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatRupiah, formatDate } from "@/lib/utils";
import { numberToWords } from "@/lib/number-to-words";
import { ORDER_STATUS_LABELS, UNIT_OPTIONS } from "@/lib/company-config";
import {
  DemoOrder,
  loadDemoOrders,
  saveDemoOrders,
  resetDemoOrders,
} from "@/lib/demo-storage";
import {
  SolarArrowRight,
  SolarCard,
  SolarCheckCircle,
  SolarLayers,
  SolarPrinter,
  SolarRestart,
} from "./SolarIcons";

function buildNewDemoOrder(params: {
  customerName: string;
  productName: string;
  qty: number;
  unit: string;
  unitPrice: number;
  shipping: number;
  dpPercent: number;
}): DemoOrder[] {
  const existing = loadDemoOrders();
  const seq = existing.length + 42;
  const stamp = Date.now();
  const nowIso = new Date(stamp).toISOString();
  const subtotal = Math.max(0, params.qty) * Math.max(0, params.unitPrice);
  const total = subtotal + Math.max(0, params.shipping);
  const dpAmount = Math.round((total * params.dpPercent) / 100);
  const remaining = Math.max(0, total - dpAmount);

  const newOrder: DemoOrder = {
    id: `demo-ord-${stamp}`,
    orderNumber: `ORD-2026-0${seq}`,
    description: params.productName.trim(),
    quantity: params.qty,
    unit: params.unit,
    totalPrice: total,
    shippingFee: params.shipping || 0,
    shippingFeeDescription: params.shipping > 0 ? "Ongkos Kirim" : undefined,
    paidAmount: dpAmount,
    remainingAmount: remaining,
    status: remaining === 0 ? "COMPLETED" : "PENDING",
    orderDate: nowIso,
    customer: {
      name: params.customerName.trim(),
      phone: "0812-0000-8899",
    },
    items: [
      {
        id: `demo-item-${stamp}`,
        description: params.productName.trim(),
        quantity: params.qty,
        unit: params.unit,
        pricePerUnit: params.unitPrice,
        subtotal,
      },
    ],
    payments:
      dpAmount > 0
        ? [
            {
              id: `demo-pay-${stamp}`,
              receiptNumber: `KW-2026-0${seq}-1`,
              paymentType: remaining === 0 ? "PELUNASAN" : "DP",
              amount: dpAmount,
              paymentMethod: "Transfer BCA",
              paymentDate: nowIso,
            },
          ]
        : [],
  };

  return [newOrder, ...existing];
}

/**
 * Real Interactive Order & DP Form in Hero:
 * Actually saves the created order to localStorage (same store as /demo) and opens /demo.
 */
export function HeroOrderCalculator() {
  const router = useRouter();
  const [customerName, setCustomerName] = useState("Komunitas Desain");
  const [productName, setProductName] = useState("Kaos Polo Panitia");
  const [qty, setQty] = useState<number>(120);
  const [unit, setUnit] = useState<string>("pcs");
  const [unitPrice, setUnitPrice] = useState<number>(60000);
  const [shipping, setShipping] = useState<number>(45000);
  const [dpPercent, setDpPercent] = useState<number>(50);

  const subtotal = Math.max(0, qty) * Math.max(0, unitPrice);
  const total = subtotal + Math.max(0, shipping);
  const dpAmount = Math.round((total * dpPercent) / 100);
  const remaining = Math.max(0, total - dpAmount);

  const handleSubmitToDemo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !productName.trim() || qty <= 0 || unitPrice <= 0) return;

    const updated = buildNewDemoOrder({
      customerName,
      productName,
      qty,
      unit,
      unitPrice,
      shipping,
      dpPercent,
    });
    saveDemoOrders(updated);
    router.push("/demo");
  };

  return (
    <form
      onSubmit={handleSubmitToDemo}
      data-ui="true"
      className="bg-white border border-[#E2E5E8] rounded-3xl p-5 sm:p-7"
    >
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E2E5E8]">
        <div>
          <span className="text-xs font-semibold text-[#454745]">
            Form Order Cepat
          </span>
          <h2 className="text-base sm:text-lg font-bold text-[#0E0F0C]">
            Buat Pesanan &amp; Hitung DP
          </h2>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#0066FF] text-xs font-bold">
          Tersimpan ke Demo
        </span>
      </div>

      <div className="space-y-3.5 text-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="calc-customer"
              className="block text-xs font-medium text-[#454745] mb-1"
            >
              Nama Pelanggan
            </label>
            <input
              id="calc-customer"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6F7] border border-[#E2E5E8] text-[#0E0F0C] font-semibold focus:bg-white focus:outline-none focus:border-[#0066FF]"
            />
          </div>
          <div>
            <label
              htmlFor="calc-product"
              className="block text-xs font-medium text-[#454745] mb-1"
            >
              Produk Konveksi
            </label>
            <input
              id="calc-product"
              required
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6F7] border border-[#E2E5E8] text-[#0E0F0C] font-semibold focus:bg-white focus:outline-none focus:border-[#0066FF]"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label
              htmlFor="calc-qty"
              className="block text-xs font-medium text-[#454745] mb-1"
            >
              Jumlah
            </label>
            <input
              id="calc-qty"
              type="number"
              min={1}
              required
              value={qty || ""}
              onChange={(e) => setQty(Number(e.target.value) || 0)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#F5F6F7] border border-[#E2E5E8] text-[#0E0F0C] font-bold focus:bg-white focus:outline-none focus:border-[#0066FF]"
            />
          </div>
          <div>
            <label
              htmlFor="calc-unit"
              className="block text-xs font-medium text-[#454745] mb-1"
            >
              Satuan
            </label>
            <select
              id="calc-unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#F5F6F7] border border-[#E2E5E8] text-[#0E0F0C] font-semibold focus:bg-white focus:outline-none focus:border-[#0066FF]"
            >
              {UNIT_OPTIONS.map((u) => (
                <option key={u.value} value={u.value}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="calc-price"
              className="block text-xs font-medium text-[#454745] mb-1"
            >
              Harga/Unit
            </label>
            <input
              id="calc-price"
              type="number"
              min={0}
              step={1000}
              required
              value={unitPrice || ""}
              onChange={(e) => setUnitPrice(Number(e.target.value) || 0)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#F5F6F7] border border-[#E2E5E8] text-[#0E0F0C] font-bold focus:bg-white focus:outline-none focus:border-[#0066FF]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 items-end">
          <div>
            <label
              htmlFor="calc-ship"
              className="block text-xs font-medium text-[#454745] mb-1"
            >
              Ongkos Kirim (Rp)
            </label>
            <input
              id="calc-ship"
              type="number"
              min={0}
              step={5000}
              value={shipping || ""}
              onChange={(e) => setShipping(Number(e.target.value) || 0)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6F7] border border-[#E2E5E8] text-[#0E0F0C] font-bold focus:bg-white focus:outline-none focus:border-[#0066FF]"
            />
          </div>
          <div>
            <span className="block text-xs font-medium text-[#454745] mb-1">
              Skema DP
            </span>
            <div className="grid grid-cols-3 gap-1 bg-[#F5F6F7] border border-[#E2E5E8] p-1 rounded-xl">
              {[30, 50, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setDpPercent(pct)}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    dpPercent === pct
                      ? "bg-[#0066FF] text-white"
                      : "text-[#454745] hover:text-[#0E0F0C]"
                  }`}
                >
                  {pct === 100 ? "Lunas" : `${pct}%`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Breakdown lines */}
        <div className="pt-3 border-t border-[#E2E5E8] space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between text-[#454745]">
            <span>Total Tagihan Order</span>
            <span className="font-bold text-[#0E0F0C]">{formatRupiah(total)}</span>
          </div>
          <div className="flex justify-between text-[#454745]">
            <span>DP Dibayar ({dpPercent}%)</span>
            <span className="font-bold text-[#0E0F0C]">{formatRupiah(dpAmount)}</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-[#E2E5E8]">
            <span className="font-semibold text-[#0E0F0C]">Sisa Tagihan</span>
            <span className="text-base sm:text-lg font-extrabold text-[#0E0F0C]">
              {formatRupiah(remaining)}
            </span>
          </div>
        </div>

        {/* Terbilang preview (numberToWords already includes RUPIAH) */}
        <div className="p-3 rounded-xl bg-[#F5F6F7]">
          <div className="text-[11px] font-medium text-[#454745]">Terbilang DP:</div>
          <div className="text-xs font-bold text-[#0E0F0C] mt-0.5 leading-snug">
            {dpAmount > 0 ? numberToWords(dpAmount) : "NOL RUPIAH"}
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3.5 rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <span>Simpan Order &amp; Buka di Demo</span>
          <SolarArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}

/**
 * 4-stage interactive fragments for "Alur Kerja" tab section.
 */
export function StageFragment({ stage }: { stage: number }) {
  if (stage === 0) {
    return (
      <div
        data-ui="true"
        className="w-full max-w-[440px] bg-white text-[#0E0F0C] rounded-2xl p-5 border border-[#E2E5E8]"
      >
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E2E5E8]">
          <span className="text-sm font-bold flex items-center gap-2">
            <SolarLayers className="w-4 h-4 text-[#0066FF]" /> Buat Pesanan Baru
          </span>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#F5F6F7] text-[#0E0F0C]">
            #ORD-2026-048
          </span>
        </div>
        <div className="space-y-3 text-sm">
          <div className="p-3 rounded-xl bg-[#F5F6F7]">
            <div className="text-xs text-[#454745]">Pelanggan</div>
            <div className="font-semibold text-[#0E0F0C]">Komunitas Desain · 0812-0000-8899</div>
          </div>
          <div className="p-3 rounded-xl bg-[#F5F6F7] space-y-1.5">
            <div className="flex justify-between">
              <span className="font-semibold">Lanyard Printing 2cm (250 pcs)</span>
              <span className="font-semibold">Rp 2.125.000</span>
            </div>
            <div className="flex justify-between text-[#454745] text-xs">
              <span>Ongkos Kirim (Cargo)</span>
              <span>Rp 45.000</span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[#E2E5E8]">
            <div>
              <div className="text-xs text-[#454745]">DP Awal</div>
              <div className="font-bold text-[#0066FF]">Rp 1.000.000</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-[#454745]">Total Tagihan</div>
              <div className="font-extrabold text-[#0E0F0C]">Rp 2.170.000</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (stage === 1) {
    const steps = [
      { label: "PENDING", desc: "Order diterima & masuk antrean", done: true, active: false },
      { label: "PRODUCTION", desc: "Proses sablon & jahit berjalan", done: false, active: true },
      { label: "READY", desc: "Barang siap diambil / dikirim", done: false, active: false },
      { label: "COMPLETED", desc: "Pesanan selesai & lunas", done: false, active: false },
    ];
    return (
      <div
        data-ui="true"
        className="w-full max-w-[440px] bg-white text-[#0E0F0C] rounded-2xl p-5 border border-[#E2E5E8]"
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E2E5E8]">
          <span className="text-sm font-bold">Status Produksi</span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EFF6FF] text-[#0066FF]">
            PRODUCTION
          </span>
        </div>
        <div className="space-y-2.5">
          {steps.map((s) => (
            <div
              key={s.label}
              className={`flex items-center justify-between p-3 rounded-xl transition-colors ${
                s.active
                  ? "bg-[#EFF6FF] border border-[#0066FF]/35"
                  : s.done
                    ? "bg-[#F5F6F7]"
                    : "bg-white border border-[#E2E5E8] opacity-60"
              }`}
            >
              <div>
                <div className="text-xs font-bold text-[#0E0F0C]">{s.label}</div>
                <div className="text-xs text-[#454745]">{s.desc}</div>
              </div>
              {s.done && <SolarCheckCircle className="w-4 h-4 text-[#0066FF]" />}
              {s.active && <span className="w-2.5 h-2.5 rounded-full bg-[#0066FF]" />}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (stage === 2) {
    return (
      <div
        data-ui="true"
        className="w-full max-w-[440px] bg-white text-[#0E0F0C] rounded-2xl p-5 border border-[#E2E5E8]"
      >
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E2E5E8]">
          <span className="text-sm font-bold flex items-center gap-2">
            <SolarCard className="w-4 h-4 text-[#0066FF]" /> Riwayat Pembayaran
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#0066FF] text-white">
            LUNAS
          </span>
        </div>
        <div className="space-y-2.5 text-sm">
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#F5F6F7]">
            <div>
              <div className="font-semibold text-[#0E0F0C]">DP Awal · Transfer Bank</div>
              <div className="text-xs text-[#454745]">Pembayaran tahap pertama</div>
            </div>
            <span className="font-bold text-[#0E0F0C]">Rp 1.000.000</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#F5F6F7]">
            <div>
              <div className="font-semibold text-[#0E0F0C]">Pelunasan · Tunai / Cash</div>
              <div className="text-xs text-[#454745]">Pelunasan akhir</div>
            </div>
            <span className="font-bold text-[#0E0F0C]">Rp 1.170.000</span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[#E2E5E8]">
            <span className="text-xs text-[#454745]">Sisa Tagihan</span>
            <span className="text-base font-extrabold text-[#0066FF]">Rp 0</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      data-ui="true"
      className="w-full max-w-[440px] bg-white text-[#0E0F0C] rounded-2xl p-5 border border-[#E2E5E8]"
    >
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E2E5E8]">
        <div>
          <div className="text-xs text-[#454745]">KWITANSI RESMI</div>
          <div className="text-base font-extrabold text-[#0E0F0C]">KonveksiHub POS</div>
        </div>
        <img
          src="/logo.png"
          alt="Logo KonveksiHub"
          width={36}
          height={36}
          className="w-9 h-9 object-contain rounded"
        />
      </div>
      <div className="space-y-2.5 text-sm mb-4">
        <div className="flex justify-between">
          <span className="text-[#454745]">Nominal Pembayaran</span>
          <span className="font-extrabold text-[#0E0F0C]">Rp 2.170.000</span>
        </div>
        <div className="p-3 rounded-xl bg-[#F5F6F7]">
          <div className="text-xs text-[#454745]">Terbilang Otomatis</div>
          <div className="font-semibold text-[#0E0F0C] mt-0.5">
            DUA JUTA SERATUS TUJUH PULUH RIBU RUPIAH
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-[#E2E5E8] text-xs">
        <span className="text-[#454745]">Siap Print &amp; Simpan Gambar</span>
        <span className="px-3 py-1.5 rounded-full bg-[#0066FF] text-white font-bold inline-flex items-center gap-1.5">
          <SolarPrinter className="w-4 h-4" /> Ekspor PNG
        </span>
      </div>
    </div>
  );
}

/**
 * Real Live Demo Order Card connected directly to localStorage (lib/demo-storage.ts).
 * Every status change & payment update persists into /demo and opens the real /receipts/[id] page.
 */
export function InteractiveOrderSimulation() {
  const [orders, setOrders] = useState<DemoOrder[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setOrders(loadDemoOrders());
      setLoaded(true);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  // Pick the first unpaid order, or fallback to the first order
  const activeOrder =
    orders.find((o) => o.remainingAmount > 0) || orders[0] || null;

  const handleStatusChange = (nextStatus: DemoOrder["status"]) => {
    if (!activeOrder) return;
    const next = orders.map((o) =>
      o.id === activeOrder.id ? { ...o, status: nextStatus } : o
    );
    setOrders(next);
    saveDemoOrders(next);
  };

  const handlePayOff = () => {
    if (!activeOrder || activeOrder.remainingAmount <= 0) return;
    const payAmount = activeOrder.remainingAmount;
    const nowIso = new Date().toISOString();
    const next = orders.map((o) =>
      o.id === activeOrder.id
        ? {
            ...o,
            paidAmount: o.totalPrice,
            remainingAmount: 0,
            status: "COMPLETED" as const,
            payments: [
              ...o.payments,
              {
                id: `demo-pay-${Date.now()}`,
                receiptNumber: `KW-${o.orderNumber}-${o.payments.length + 1}`,
                paymentType: "PELUNASAN" as const,
                amount: payAmount,
                paymentMethod: "Transfer BCA",
                paymentDate: nowIso,
              },
            ],
          }
        : o
    );
    setOrders(next);
    saveDemoOrders(next);
  };

  const handleReset = () => {
    const fresh = resetDemoOrders();
    setOrders(fresh);
  };

  if (!loaded || !activeOrder) {
    return (
      <div
        data-ui="true"
        className="rounded-3xl p-6 sm:p-7 border border-[#E2E5E8] bg-white text-sm text-[#454745]"
      >
        Memuat data order demo dari localStorage...
      </div>
    );
  }

  const isPaid = activeOrder.remainingAmount === 0;

  return (
    <div
      data-ui="true"
      className="rounded-3xl p-6 sm:p-7 border border-[#E2E5E8] bg-white space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#454745]">
              {activeOrder.orderNumber} · {formatDate(new Date(activeOrder.orderDate))}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                isPaid
                  ? "bg-[#ECFDF5] text-[#0F766E]"
                  : "bg-[#EFF6FF] text-[#0066FF]"
              }`}
            >
              {ORDER_STATUS_LABELS[activeOrder.status]}
            </span>
          </div>
          <h4 className="text-lg font-bold text-[#0E0F0C] mt-1.5">
            {activeOrder.description} ({activeOrder.quantity} {activeOrder.unit})
          </h4>
          <p className="text-sm text-[#454745] mt-0.5">
            Pelanggan: <span className="font-semibold text-[#0E0F0C]">{activeOrder.customer.name}</span> · Terbayar{" "}
            <span className="font-semibold text-[#0F766E]">{formatRupiah(activeOrder.paidAmount)}</span> · Sisa{" "}
            <span className="font-semibold text-[#0E0F0C]">{formatRupiah(activeOrder.remainingAmount)}</span>
          </p>
        </div>

        <div className="text-left sm:text-right">
          <div className="text-xs text-[#454745]">Total Tagihan</div>
          <div className="text-xl font-extrabold text-[#0E0F0C]">
            {formatRupiah(activeOrder.totalPrice)}
          </div>
        </div>
      </div>

      {/* Real Status Switcher synced with /demo */}
      <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[#E2E5E8]">
        <span className="text-xs font-semibold text-[#454745] mr-1">Ubah Status:</span>
        {(["PENDING", "PRODUCTION", "READY", "COMPLETED"] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => handleStatusChange(st)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
              activeOrder.status === st
                ? "bg-[#0E0F0C] text-white"
                : "bg-[#F5F6F7] text-[#454745] hover:text-[#0E0F0C]"
            }`}
          >
            {ORDER_STATUS_LABELS[st]}
          </button>
        ))}
      </div>

      {/* Real Action Row */}
      <div className="pt-4 border-t border-[#E2E5E8] flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#454745]">
          {activeOrder.paidAmount > 0
            ? `Terbilang Terbayar: ${numberToWords(activeOrder.paidAmount)}`
            : "Belum ada pembayaran masuk"}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/receipts/${activeOrder.id}`}
            target="_blank"
            className="px-4 py-2 rounded-full bg-[#F5F6F7] hover:bg-[#E2E5E8] text-[#0E0F0C] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <SolarPrinter className="w-4 h-4" />
            <span>Cetak Kwitansi</span>
          </Link>

          {!isPaid ? (
            <button
              type="button"
              onClick={handlePayOff}
              className="px-5 py-2 rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>Lunasi Tagihan</span>
              <SolarArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 rounded-full bg-white border border-[#E2E5E8] text-[#0E0F0C] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#F5F6F7] transition-colors"
            >
              <SolarRestart className="w-4 h-4" />
              <span>Reset Data Demo</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
