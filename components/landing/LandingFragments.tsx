"use client";

import React, { useState } from "react";
import {
  Check,
  Printer,
  ArrowRight,
  RotateCcw,
  Package,
  CreditCard,
  TrendingUp,
  Layers,
} from "lucide-react";

/**
 * Interactive Hero POS Mockup with 3 live tabs: Ringkasan, Cicilan DP, Kwitansi.
 * Portfolio-safe: no signatures, no stamps, no bank account numbers.
 */
export function HeroPosMockup() {
  const [tab, setTab] = useState<0 | 1 | 2>(0);

  return (
    <div className="relative">
      {/* Subtle ambient glow behind mockup */}
      <div
        aria-hidden="true"
        className="absolute -inset-4 bg-gradient-to-tr from-blue-100/80 via-indigo-50/60 to-emerald-100/60 rounded-3xl blur-2xl opacity-80"
      />

      {/* Main POS Window */}
      <div
        data-ui="true"
        className="relative bg-white border border-slate-200/90 rounded-2xl shadow-xl shadow-slate-900/5 overflow-hidden"
      >
        {/* Top bar */}
        <div className="px-5 py-3.5 bg-slate-50/90 border-b border-slate-200/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <img
              src="/logo.png"
              alt="Logo KonveksiHub"
              width={24}
              height={24}
              className="w-6 h-6 object-contain rounded"
            />
            <span className="text-sm font-bold text-slate-900">KonveksiHub POS</span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
              v2.0
            </span>
          </div>
          <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
            {["Ringkasan", "Cicilan DP", "Kwitansi"].map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => setTab(idx as 0 | 1 | 2)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  tab === idx
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Mockup Content */}
        <div className="p-5 sm:p-6 min-h-[280px] flex flex-col justify-between">
          {tab === 0 && (
            <>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Omset Hari Ini</span>
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <div className="text-lg sm:text-xl font-extrabold text-slate-900 mt-1">
                    Rp 12.450.000
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/70">
                  <div className="flex items-center justify-between text-xs text-blue-700">
                    <span>Order Aktif</span>
                    <Package className="w-3.5 h-3.5 text-blue-600" />
                  </div>
                  <div className="text-lg sm:text-xl font-extrabold text-blue-950 mt-1">
                    14 Pesanan
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200/80">
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      #ORD-042 · Lanyard Printing 2cm
                    </div>
                    <div className="text-[11px] text-slate-500">300 pcs · DP Terbayar 50%</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-700">
                    PRODUCTION
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200/80">
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      #ORD-041 · Kaos Polo Panitia
                    </div>
                    <div className="text-[11px] text-slate-500">120 pcs · Lunas</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-700">
                    READY
                  </span>
                </div>
              </div>
            </>
          )}

          {tab === 1 && (
            <>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <div className="text-xs text-slate-500">Pembayaran Bertahap · #ORD-042</div>
                  <div className="text-base font-extrabold text-slate-900 mt-0.5">
                    Transfer Bank / Tunai
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                  Cicilan ke-2
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 my-4">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="text-[11px] text-slate-500">Total Order</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">Rp 4.500.000</div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/70">
                  <div className="text-[11px] text-emerald-700">Sudah Masuk</div>
                  <div className="text-sm font-bold text-emerald-800 mt-0.5">Rp 2.000.000</div>
                </div>
                <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200/70">
                  <div className="text-[11px] text-blue-700">Sisa Tagihan</div>
                  <div className="text-sm font-bold text-blue-800 mt-0.5">Rp 2.500.000</div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Progres Pelunasan</span>
                  <span className="font-semibold text-slate-900">44%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full w-[44%] rounded-full bg-blue-600" />
                </div>
              </div>
            </>
          )}

          {tab === 2 && (
            <>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <div className="text-xs text-slate-500">Kwitansi Resmi · /receipts/042</div>
                  <div className="text-base font-extrabold text-slate-900 mt-0.5">
                    KonveksiHub Official
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                  Siap Cetak
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 my-4">
                <div className="text-xs text-slate-500">Kalimat Terbilang Otomatis:</div>
                <div className="text-sm font-bold text-slate-900 mt-1 leading-snug">
                  &ldquo;Dua Juta Lima Ratus Ribu Rupiah&rdquo;
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                <span>Format: A5 Print &amp; PNG</span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-blue-600">
                  <Printer className="w-3.5 h-3.5" /> Ekspor Instan
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Floating bottom-left pill */}
      <div className="hidden sm:flex items-center gap-2.5 absolute -bottom-4 -left-4 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 shadow-lg shadow-slate-900/5">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
        <span className="text-xs font-semibold text-slate-800">
          Terbilang &amp; Sisa Tagihan Otomatis
        </span>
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
        className="w-full max-w-[440px] bg-white text-slate-900 rounded-2xl p-5 border border-slate-200 shadow-lg shadow-slate-900/5"
      >
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
          <span className="text-sm font-bold flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" /> Buat Pesanan Baru
          </span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
            #ORD-2026-048
          </span>
        </div>
        <div className="space-y-3 text-sm">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
            <div className="text-xs text-slate-500">Pelanggan</div>
            <div className="font-semibold text-slate-900">Komunitas Desain · 08xx-xxxx-xxxx</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 space-y-1.5">
            <div className="flex justify-between">
              <span className="font-semibold">Lanyard Printing 2cm (250 pcs)</span>
              <span className="font-semibold">Rp 2.125.000</span>
            </div>
            <div className="flex justify-between text-slate-500 text-xs">
              <span>Ongkos Kirim (Cargo)</span>
              <span>Rp 45.000</span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <div>
              <div className="text-xs text-slate-500">DP Awal</div>
              <div className="font-bold text-blue-600">Rp 1.000.000</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500">Total Tagihan</div>
              <div className="font-extrabold text-slate-900">Rp 2.170.000</div>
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
        className="w-full max-w-[440px] bg-white text-slate-900 rounded-2xl p-5 border border-slate-200 shadow-lg shadow-slate-900/5"
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
          <span className="text-sm font-bold">Status Produksi</span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
            PRODUCTION
          </span>
        </div>
        <div className="space-y-2.5">
          {steps.map((s) => (
            <div
              key={s.label}
              className={`flex items-center justify-between p-3 rounded-xl transition-colors ${
                s.active
                  ? "bg-blue-50 border border-blue-200"
                  : s.done
                    ? "bg-slate-50 border border-slate-200/60"
                    : "bg-white border border-slate-200/60 opacity-60"
              }`}
            >
              <div>
                <div className="text-xs font-bold text-slate-900">{s.label}</div>
                <div className="text-xs text-slate-500">{s.desc}</div>
              </div>
              {s.done && <Check className="w-4 h-4 text-emerald-600" />}
              {s.active && <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />}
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
        className="w-full max-w-[440px] bg-white text-slate-900 rounded-2xl p-5 border border-slate-200 shadow-lg shadow-slate-900/5"
      >
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
          <span className="text-sm font-bold flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-emerald-600" /> Riwayat Pembayaran
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
            LUNAS
          </span>
        </div>
        <div className="space-y-2.5 text-sm">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/60">
            <div>
              <div className="font-semibold text-slate-900">DP Awal · Transfer Bank</div>
              <div className="text-xs text-slate-500">Pembayaran tahap pertama</div>
            </div>
            <span className="font-bold text-slate-900">Rp 1.000.000</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/60">
            <div>
              <div className="font-semibold text-slate-900">Pelunasan · Tunai / Cash</div>
              <div className="text-xs text-slate-500">Pelunasan akhir</div>
            </div>
            <span className="font-bold text-slate-900">Rp 1.170.000</span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <span className="text-xs text-slate-500">Sisa Tagihan</span>
            <span className="text-base font-extrabold text-emerald-600">Rp 0</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      data-ui="true"
      className="w-full max-w-[440px] bg-white text-slate-900 rounded-2xl p-5 border border-slate-200 shadow-lg shadow-slate-900/5"
    >
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
        <div>
          <div className="text-xs text-slate-500">KWITANSI RESMI</div>
          <div className="text-base font-extrabold text-slate-900">KonveksiHub POS</div>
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
          <span className="text-slate-500">Nominal Pembayaran</span>
          <span className="font-extrabold text-slate-900">Rp 2.170.000</span>
        </div>
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
          <div className="text-xs text-slate-500">Terbilang Otomatis</div>
          <div className="font-semibold text-slate-900 mt-0.5">
            Dua Juta Seratus Tujuh Puluh Ribu Rupiah
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
        <span className="text-slate-500">Siap Print &amp; Simpan Gambar</span>
        <span className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold inline-flex items-center gap-1.5">
          <Printer className="w-3.5 h-3.5" /> Ekspor PNG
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
      className={`rounded-2xl p-5 sm:p-6 border transition-all duration-300 ${
        completed
          ? "bg-emerald-50/50 border-emerald-200 shadow-sm"
          : "bg-white border-slate-200 shadow-lg shadow-slate-900/5"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">#ORD-2026-041</span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                completed
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-blue-100 text-blue-700"
              }`}
            >
              {completed ? "COMPLETED" : "PRODUCTION"}
            </span>
          </div>
          <h4 className="text-lg font-bold text-slate-900 mt-1.5">
            Kaos Polo Panitia — 120 pcs
          </h4>
          <p className="text-sm text-slate-500 mt-0.5">
            {completed
              ? "Terbayar Rp 7.200.000 · Sisa Tagihan Rp 0 (Lunas)"
              : "DP Terbayar Rp 3.000.000 · Sisa Tagihan Rp 4.200.000"}
          </p>
        </div>

        <div className="text-left sm:text-right">
          <div className="text-xs text-slate-500">Total Tagihan</div>
          <div className="text-xl font-extrabold text-slate-900">Rp 7.200.000</div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs sm:text-sm text-slate-600">
          {completed
            ? "Terbilang: Tujuh Juta Dua Ratus Ribu Rupiah · Kwitansi siap cetak."
            : "Coba klik tombol di kanan untuk melihat kalkulasi pelunasan otomatis:"}
        </span>

        {!completed ? (
          <button
            type="button"
            onClick={() => setCompleted(true)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
          >
            <span>Lunasi &amp; Selesaikan</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCompleted(false)}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-slate-50 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Simulasi</span>
          </button>
        )}
      </div>
    </div>
  );
}
