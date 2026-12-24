"use client";

import React, { useState } from "react";
import Link from "next/link";
import { formatRupiah } from "@/lib/utils";
import { numberToWords } from "@/lib/number-to-words";
import {
  SolarArrowRight,
  SolarCard,
  SolarCheckCircle,
  SolarLayers,
  SolarPrinter,
  SolarRestart,
} from "./SolarIcons";

/**
 * Clean, flat Wise-style Interactive Hero Calculator (zero gradients, crisp 1px borders).
 */
export function HeroOrderCalculator() {
  const [qty, setQty] = useState<number>(120);
  const [unitPrice, setUnitPrice] = useState<number>(60000);
  const [shipping, setShipping] = useState<number>(45000);
  const [dpPercent, setDpPercent] = useState<number>(50);

  const subtotal = Math.max(0, qty) * Math.max(0, unitPrice);
  const total = subtotal + Math.max(0, shipping);
  const dpAmount = Math.round((total * dpPercent) / 100);
  const remaining = Math.max(0, total - dpAmount);

  return (
    <div
      data-ui="true"
      className="bg-white border border-[#E2E5E8] rounded-3xl p-5 sm:p-7"
    >
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E2E5E8]">
        <div>
          <span className="text-xs font-semibold text-[#454745]">
            Kalkulator Order &amp; DP
          </span>
          <h2 className="text-base sm:text-lg font-bold text-[#0E0F0C]">
            Simulasi Hitung Tagihan
          </h2>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#0066FF] text-xs font-bold">
          Live
        </span>
      </div>

      <div className="space-y-4 text-sm">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="calc-qty"
              className="block text-xs font-medium text-[#454745] mb-1.5"
            >
              Jumlah (pcs)
            </label>
            <input
              id="calc-qty"
              type="number"
              min={1}
              value={qty || ""}
              onChange={(e) => setQty(Number(e.target.value) || 0)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6F7] border border-[#E2E5E8] text-[#0E0F0C] font-bold focus:outline-none focus:border-[#0E0F0C]"
            />
          </div>
          <div>
            <label
              htmlFor="calc-price"
              className="block text-xs font-medium text-[#454745] mb-1.5"
            >
              Harga Satuan (Rp)
            </label>
            <input
              id="calc-price"
              type="number"
              min={0}
              step={1000}
              value={unitPrice || ""}
              onChange={(e) => setUnitPrice(Number(e.target.value) || 0)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6F7] border border-[#E2E5E8] text-[#0E0F0C] font-bold focus:outline-none focus:border-[#0E0F0C]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 items-end">
          <div>
            <label
              htmlFor="calc-ship"
              className="block text-xs font-medium text-[#454745] mb-1.5"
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
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6F7] border border-[#E2E5E8] text-[#0E0F0C] font-bold focus:outline-none focus:border-[#0E0F0C]"
            />
          </div>
          <div>
            <span className="block text-xs font-medium text-[#454745] mb-1.5">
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
                      ? "bg-[#0B1F44] text-white"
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

        {/* Terbilang preview */}
        <div className="p-3 rounded-xl bg-[#F5F6F7]">
          <div className="text-[11px] font-medium text-[#454745]">Terbilang DP:</div>
          <div className="text-xs font-bold text-[#0E0F0C] mt-0.5 leading-snug">
            {dpAmount > 0 ? `${numberToWords(dpAmount)} Rupiah` : "Nol Rupiah"}
          </div>
        </div>

        <Link
          href="/demo"
          className="w-full py-3.5 rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
        >
          <span>Buat Order Ini di Demo</span>
          <SolarArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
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
            <div className="font-semibold text-[#0E0F0C]">Komunitas Desain · 08xx-xxxx-xxxx</div>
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
              {s.active && <span className="w-2.5 h-2.5 rounded-full bg-[#0B1F44]" />}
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
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#0B1F44] text-white">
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
            Dua Juta Seratus Tujuh Puluh Ribu Rupiah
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
 * Interactive Order Lifecycle Simulation Card.
 */
export function InteractiveOrderSimulation() {
  const [completed, setCompleted] = useState(false);

  return (
    <div
      data-ui="true"
      className={`rounded-3xl p-6 sm:p-7 border transition-colors ${
        completed
          ? "bg-[#EFF6FF]/70 border-[#0066FF]/30"
          : "bg-white border-[#E2E5E8]"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#454745]">#ORD-2026-041</span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                completed
                  ? "bg-[#0B1F44] text-white"
                  : "bg-[#F5F6F7] text-[#0E0F0C]"
              }`}
            >
              {completed ? "COMPLETED" : "PRODUCTION"}
            </span>
          </div>
          <h4 className="text-lg font-bold text-[#0E0F0C] mt-1.5">
            Kaos Polo Panitia — 120 pcs
          </h4>
          <p className="text-sm text-[#454745] mt-0.5">
            {completed
              ? "Terbayar Rp 7.200.000 · Sisa Tagihan Rp 0 (Lunas)"
              : "DP Terbayar Rp 3.000.000 · Sisa Tagihan Rp 4.200.000"}
          </p>
        </div>

        <div className="text-left sm:text-right">
          <div className="text-xs text-[#454745]">Total Tagihan</div>
          <div className="text-xl font-extrabold text-[#0E0F0C]">Rp 7.200.000</div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-[#E2E5E8] flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs sm:text-sm text-[#454745]">
          {completed
            ? "Terbilang: Tujuh Juta Dua Ratus Ribu Rupiah · Kwitansi siap cetak."
            : "Klik tombol di kanan untuk melihat simulasi pelunasan otomatis:"}
        </span>

        {!completed ? (
          <button
            type="button"
            onClick={() => setCompleted(true)}
            className="px-5 py-2.5 rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <span>Lunasi &amp; Selesaikan</span>
            <SolarArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCompleted(false)}
            className="px-4 py-2 rounded-full bg-white border border-[#E2E5E8] text-[#0E0F0C] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#F5F6F7] transition-colors"
          >
            <SolarRestart className="w-4 h-4" />
            <span>Reset Simulasi</span>
          </button>
        )}
      </div>
    </div>
  );
}

