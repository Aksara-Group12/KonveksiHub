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
 * Interactive Hero POS Mockup styled in ClaPos palette (#F7FCF9, #0C0C0C, #AEE5BA, #229339).
 */
export function HeroPosMockup() {
  const [tab, setTab] = useState<0 | 1 | 2>(0);

  return (
    <div className="relative">
      {/* Mint & green ambient glow */}
      <div
        aria-hidden="true"
        className="absolute -inset-4 bg-gradient-to-tr from-[#AEE5BA]/60 via-[#F7FCF9] to-[#229339]/20 rounded-3xl blur-2xl opacity-90"
      />

      {/* Main POS Window */}
      <div
        data-ui="true"
        className="relative bg-white border border-emerald-900/15 rounded-3xl shadow-xl shadow-emerald-950/5 overflow-hidden"
      >
        {/* Top bar */}
        <div className="px-5 py-3.5 bg-[#F7FCF9] border-b border-emerald-900/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <img
              src="/logo.png"
              alt="Logo KonveksiHub"
              width={24}
              height={24}
              className="w-6 h-6 object-contain rounded"
            />
            <span className="text-sm font-bold text-[#0C0C0C]">KonveksiHub POS</span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#AEE5BA]/50 text-[#285B1F]">
              v2.0
            </span>
          </div>
          <div className="flex items-center gap-1 bg-emerald-950/5 p-1 rounded-xl">
            {["Kasir", "Cicilan DP", "Kwitansi"].map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => setTab(idx as 0 | 1 | 2)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  tab === idx
                    ? "bg-[#0C0C0C] text-white shadow-sm"
                    : "text-[#5F5F5F] hover:text-[#0C0C0C]"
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
                <div className="p-3.5 rounded-2xl bg-[#F7FCF9] border border-emerald-900/10">
                  <div className="flex items-center justify-between text-xs text-[#5F5F5F]">
                    <span>Omset Hari Ini</span>
                    <TrendingUp className="w-3.5 h-3.5 text-[#229339]" />
                  </div>
                  <div className="text-lg sm:text-xl font-extrabold text-[#0C0C0C] mt-1">
                    Rp 12.450.000
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#AEE5BA]/35 border border-[#229339]/25">
                  <div className="flex items-center justify-between text-xs text-[#285B1F]">
                    <span>Order Aktif</span>
                    <Package className="w-3.5 h-3.5 text-[#229339]" />
                  </div>
                  <div className="text-lg sm:text-xl font-extrabold text-[#0C0C0C] mt-1">
                    14 Pesanan
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-emerald-900/10">
                  <div>
                    <div className="text-xs font-bold text-[#0C0C0C]">
                      #ORD-042 · Lanyard Printing 2cm
                    </div>
                    <div className="text-[11px] text-[#5F5F5F]">300 pcs · DP Terbayar 50%</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#AEE5BA]/45 text-[#285B1F]">
                    PRODUCTION
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-emerald-900/10">
                  <div>
                    <div className="text-xs font-bold text-[#0C0C0C]">
                      #ORD-041 · Kaos Polo Panitia
                    </div>
                    <div className="text-[11px] text-[#5F5F5F]">120 pcs · Lunas</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#229339] text-white">
                    READY
                  </span>
                </div>
              </div>
            </>
          )}

          {tab === 1 && (
            <>
              <div className="flex items-center justify-between pb-3 border-b border-emerald-900/10">
                <div>
                  <div className="text-xs text-[#5F5F5F]">Pembayaran Bertahap · #ORD-042</div>
                  <div className="text-base font-extrabold text-[#0C0C0C] mt-0.5">
                    Transfer Bank / Tunai
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#A97D4A]/15 text-[#A97D4A]">
                  Cicilan ke-2
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 my-4">
                <div className="p-3 rounded-xl bg-[#F7FCF9] border border-emerald-900/10">
                  <div className="text-[11px] text-[#5F5F5F]">Total Order</div>
                  <div className="text-sm font-bold text-[#0C0C0C] mt-0.5">Rp 4.500.000</div>
                </div>
                <div className="p-3 rounded-xl bg-[#AEE5BA]/30 border border-[#229339]/25">
                  <div className="text-[11px] text-[#285B1F]">Sudah Masuk</div>
                  <div className="text-sm font-bold text-[#229339] mt-0.5">Rp 2.000.000</div>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80">
                  <div className="text-[11px] text-[#A97D4A]">Sisa Tagihan</div>
                  <div className="text-sm font-bold text-[#A97D4A] mt-0.5">Rp 2.500.000</div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-[#5F5F5F]">
                  <span>Progres Pelunasan</span>
                  <span className="font-semibold text-[#0C0C0C]">44%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-emerald-950/10 overflow-hidden">
                  <div className="h-full w-[44%] rounded-full bg-[#229339]" />
                </div>
              </div>
            </>
          )}

          {tab === 2 && (
            <>
              <div className="flex items-center justify-between pb-3 border-b border-emerald-900/10">
                <div>
                  <div className="text-xs text-[#5F5F5F]">Kwitansi Resmi · Otomatis</div>
                  <div className="text-base font-extrabold text-[#0C0C0C] mt-0.5">
                    KonveksiHub Official
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#AEE5BA]/50 text-[#285B1F]">
                  Siap Cetak
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F7FCF9] border border-emerald-900/10 my-4">
                <div className="text-xs text-[#5F5F5F]">Kalimat Terbilang Otomatis:</div>
                <div className="text-sm font-bold text-[#0C0C0C] mt-1 leading-snug">
                  &ldquo;Dua Juta Lima Ratus Ribu Rupiah&rdquo;
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#5F5F5F] pt-2 border-t border-emerald-900/10">
                <span>Format: A5 Print &amp; PNG</span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#229339]">
                  <Printer className="w-3.5 h-3.5" /> Ekspor Instan
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Floating bottom-left pill */}
      <div className="hidden sm:flex items-center gap-2.5 absolute -bottom-4 -left-4 bg-[#0C0C0C] text-white rounded-2xl px-4 py-2.5 shadow-lg">
        <span className="w-2.5 h-2.5 rounded-full bg-[#AEE5BA]" />
        <span className="text-xs font-semibold">
          Demo Interaktif · Simpan di localStorage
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
        className="w-full max-w-[440px] bg-white text-[#0C0C0C] rounded-2xl p-5 border border-emerald-900/15 shadow-lg"
      >
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-emerald-900/10">
          <span className="text-sm font-bold flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#229339]" /> Buat Pesanan Baru
          </span>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#AEE5BA]/45 text-[#285B1F]">
            #ORD-2026-048
          </span>
        </div>
        <div className="space-y-3 text-sm">
          <div className="p-3 rounded-xl bg-[#F7FCF9] border border-emerald-900/10">
            <div className="text-xs text-[#5F5F5F]">Pelanggan</div>
            <div className="font-semibold text-[#0C0C0C]">Komunitas Desain · 08xx-xxxx-xxxx</div>
          </div>
          <div className="p-3 rounded-xl bg-[#F7FCF9] border border-emerald-900/10 space-y-1.5">
            <div className="flex justify-between">
              <span className="font-semibold">Lanyard Printing 2cm (250 pcs)</span>
              <span className="font-semibold">Rp 2.125.000</span>
            </div>
            <div className="flex justify-between text-[#5F5F5F] text-xs">
              <span>Ongkos Kirim (Cargo)</span>
              <span>Rp 45.000</span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-emerald-900/10">
            <div>
              <div className="text-xs text-[#5F5F5F]">DP Awal</div>
              <div className="font-bold text-[#229339]">Rp 1.000.000</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-[#5F5F5F]">Total Tagihan</div>
              <div className="font-extrabold text-[#0C0C0C]">Rp 2.170.000</div>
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
        className="w-full max-w-[440px] bg-white text-[#0C0C0C] rounded-2xl p-5 border border-emerald-900/15 shadow-lg"
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-emerald-900/10">
          <span className="text-sm font-bold">Status Produksi</span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#AEE5BA]/50 text-[#285B1F]">
            PRODUCTION
          </span>
        </div>
        <div className="space-y-2.5">
          {steps.map((s) => (
            <div
              key={s.label}
              className={`flex items-center justify-between p-3 rounded-xl transition-colors ${
                s.active
                  ? "bg-[#AEE5BA]/30 border border-[#229339]"
                  : s.done
                    ? "bg-[#F7FCF9] border border-emerald-900/10"
                    : "bg-white border border-emerald-900/10 opacity-60"
              }`}
            >
              <div>
                <div className="text-xs font-bold text-[#0C0C0C]">{s.label}</div>
                <div className="text-xs text-[#5F5F5F]">{s.desc}</div>
              </div>
              {s.done && <Check className="w-4 h-4 text-[#229339]" />}
              {s.active && <span className="w-2.5 h-2.5 rounded-full bg-[#229339]" />}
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
        className="w-full max-w-[440px] bg-white text-[#0C0C0C] rounded-2xl p-5 border border-emerald-900/15 shadow-lg"
      >
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-emerald-900/10">
          <span className="text-sm font-bold flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#229339]" /> Riwayat Pembayaran
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#229339] text-white">
            LUNAS
          </span>
        </div>
        <div className="space-y-2.5 text-sm">
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#F7FCF9] border border-emerald-900/10">
            <div>
              <div className="font-semibold text-[#0C0C0C]">DP Awal · Transfer Bank</div>
              <div className="text-xs text-[#5F5F5F]">Pembayaran tahap pertama</div>
            </div>
            <span className="font-bold text-[#0C0C0C]">Rp 1.000.000</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#F7FCF9] border border-emerald-900/10">
            <div>
              <div className="font-semibold text-[#0C0C0C]">Pelunasan · Tunai / Cash</div>
              <div className="text-xs text-[#5F5F5F]">Pelunasan akhir</div>
            </div>
            <span className="font-bold text-[#0C0C0C]">Rp 1.170.000</span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-emerald-900/10">
            <span className="text-xs text-[#5F5F5F]">Sisa Tagihan</span>
            <span className="text-base font-extrabold text-[#229339]">Rp 0</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      data-ui="true"
      className="w-full max-w-[440px] bg-white text-[#0C0C0C] rounded-2xl p-5 border border-emerald-900/15 shadow-lg"
    >
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-emerald-900/10">
        <div>
          <div className="text-xs text-[#5F5F5F]">KWITANSI RESMI</div>
          <div className="text-base font-extrabold text-[#0C0C0C]">KonveksiHub POS</div>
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
          <span className="text-[#5F5F5F]">Nominal Pembayaran</span>
          <span className="font-extrabold text-[#0C0C0C]">Rp 2.170.000</span>
        </div>
        <div className="p-3 rounded-xl bg-[#F7FCF9] border border-emerald-900/10">
          <div className="text-xs text-[#5F5F5F]">Terbilang Otomatis</div>
          <div className="font-semibold text-[#0C0C0C] mt-0.5">
            Dua Juta Seratus Tujuh Puluh Ribu Rupiah
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-emerald-900/10 text-xs">
        <span className="text-[#5F5F5F]">Siap Print &amp; Simpan Gambar</span>
        <span className="px-3 py-1.5 rounded-lg bg-[#229339] text-white font-semibold inline-flex items-center gap-1.5">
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
          ? "bg-[#AEE5BA]/25 border-[#229339] shadow-sm"
          : "bg-white border-emerald-900/15 shadow-lg shadow-emerald-950/5"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#5F5F5F]">#ORD-2026-041</span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                completed
                  ? "bg-[#229339] text-white"
                  : "bg-[#AEE5BA]/50 text-[#285B1F]"
              }`}
            >
              {completed ? "COMPLETED" : "PRODUCTION"}
            </span>
          </div>
          <h4 className="text-lg font-bold text-[#0C0C0C] mt-1.5">
            Kaos Polo Panitia — 120 pcs
          </h4>
          <p className="text-sm text-[#5F5F5F] mt-0.5">
            {completed
              ? "Terbayar Rp 7.200.000 · Sisa Tagihan Rp 0 (Lunas)"
              : "DP Terbayar Rp 3.000.000 · Sisa Tagihan Rp 4.200.000"}
          </p>
        </div>

        <div className="text-left sm:text-right">
          <div className="text-xs text-[#5F5F5F]">Total Tagihan</div>
          <div className="text-xl font-extrabold text-[#0C0C0C]">Rp 7.200.000</div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-emerald-900/10 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs sm:text-sm text-[#5F5F5F]">
          {completed
            ? "Terbilang: Tujuh Juta Dua Ratus Ribu Rupiah · Kwitansi siap cetak."
            : "Klik tombol di kanan untuk melihat simulasi pelunasan otomatis:"}
        </span>

        {!completed ? (
          <button
            type="button"
            onClick={() => setCompleted(true)}
            className="px-4 py-2 rounded-xl bg-[#229339] hover:bg-[#285B1F] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
          >
            <span>Lunasi &amp; Selesaikan</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCompleted(false)}
            className="px-3.5 py-2 rounded-xl bg-white border border-emerald-900/20 text-[#0C0C0C] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#F7FCF9] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Simulasi</span>
          </button>
        )}
      </div>
    </div>
  );
}
