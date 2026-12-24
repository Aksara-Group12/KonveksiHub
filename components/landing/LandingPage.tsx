"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  FileText,
  Layers,
  Moon,
  Package,
  Printer,
  SlidersHorizontal,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  HeroPosMockup,
  StageFragment,
  InteractiveOrderSimulation,
} from "./LandingFragments";

const WORKFLOW_TABS = [
  {
    short: "1. Catat Order",
    title: "Input pesanan multi-item & DP awal dalam satu form",
    desc: "Tambahkan beberapa produk sekaligus dengan satuan fleksibel (pcs, lusin, kodi, meter), ongkos kirim, dan nominal DP awal langsung terhubung ke data pelanggan.",
  },
  {
    short: "2. Pantau Produksi",
    title: "Lacak status produksi dari antrean hingga siap ambil",
    desc: "Setiap pesanan bergerak jelas melalui status PENDING, PRODUCTION, READY, hingga COMPLETED sehingga tim produksi dan admin selalu sinkron.",
  },
  {
    short: "3. Cicilan & Lunas",
    title: "Terima pembayaran bertahap tanpa hitung manual",
    desc: "Catat DP, cicilan ke-2, hingga pelunasan dengan metode Transfer Bank atau Tunai. Total terbayar dan sisa piutang langsung terhitung otomatis.",
  },
  {
    short: "4. Kwitansi PNG",
    title: "Terbitkan kwitansi cetak dengan kalimat terbilang",
    desc: "Setiap pembayaran menghasilkan halaman kwitansi resmi siap print dengan nominal terbilang otomatis dan tombol ekspor langsung ke gambar PNG.",
  },
];

const FAQS = [
  {
    q: "Apa saja yang bisa dicatat di setiap pesanan KonveksiHub?",
    a: "Setiap order mendukung banyak item sekaligus dengan jumlah, satuan (pcs, lusin, kodi, meter, roll), harga per unit, deskripsi & nominal ongkos kirim, serta catatan DP awal dan data pelanggan.",
  },
  {
    q: "Bagaimana cara kerja kwitansi otomatis dan terbilang?",
    a: "Setiap pesanan otomatis memiliki halaman cetak khusus di /receipts/[id] yang dilengkapi konversi nominal ke kalimat terbilang rupiah, detail item, riwayat pembayaran, serta tombol cetak dan ekspor ke format PNG.",
  },
  {
    q: "Apakah mendukung pembayaran DP dan cicilan bertahap?",
    a: "Ya. Anda bisa mencatat DP saat order dibuat lalu menambah cicilan atau pelunasan kapan saja lewat metode Transfer Bank, QRIS, Tunai, maupun metode custom. Sisa tagihan langsung diperbarui otomatis.",
  },
  {
    q: "Bagaimana cara memantau progres produksi dan omset harian?",
    a: "Dashboard menampilkan kartu ringkasan omset hari ini, total terbayar, sisa piutang, grafik tren keuangan, serta filter berdasarkan status produksi dan rentang tanggal (Hari Ini, Bulan Ini, atau Custom).",
  },
  {
    q: "Apakah mendukung tampilan mobile dan mode gelap?",
    a: "Seluruh antarmuka dashboard, modal input order, hingga halaman cetak kwitansi dirancang responsif untuk desktop, tablet, dan smartphone, lengkap dengan fitur Dark Mode dan Light Mode.",
  },
];

export default function LandingPage() {
  const [activeStage, setActiveStage] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-blue-600 selection:text-white">
      {/* Sticky Modern Navbar */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="Logo KonveksiHub"
              width={32}
              height={32}
              className="w-8 h-8 object-contain rounded-lg"
            />
            <span className="font-extrabold text-lg tracking-tight text-slate-900">
              KonveksiHub
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/70">
              v2.0
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a href="#fitur" className="hover:text-slate-900 transition-colors">
              Fitur
            </a>
            <a href="#alur-kerja" className="hover:text-slate-900 transition-colors">
              Alur Kerja
            </a>
            <a href="#simulasi" className="hover:text-slate-900 transition-colors">
              Simulasi
            </a>
            <a href="#tanya-jawab" className="hover:text-slate-900 transition-colors">
              Tanya Jawab
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm shadow-blue-600/20 transition-all"
            >
              <span>Buka Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* HERO: Split POS Layout */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50/70 to-slate-50 pt-12 pb-16 sm:pt-20 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-10">
            {/* Left copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-blue-600" />
                <span>Sistem POS &amp; Manajemen Pesanan Konveksi v2.0</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                Kelola order konveksi lebih cepat, rapi, dan tanpa tagihan terlewat.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Satu dashboard POS terintegrasi untuk mencatat pesanan custom multi-item, memantau 4 tahap produksi, mengelola DP &amp; cicilan, hingga mencetak kwitansi otomatis.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm sm:text-base font-semibold shadow-md shadow-blue-600/20 transition-all"
                >
                  <span>Buka Dashboard POS</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#fitur"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-sm sm:text-base font-semibold transition-all"
                >
                  <span>Jelajahi Fitur</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Multi-item &amp; Ongkir
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Cicilan DP Otomatis
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Cetak &amp; Ekspor PNG
                </span>
              </div>
            </div>

            {/* Right interactive POS mockup */}
            <div className="lg:col-span-6">
              <HeroPosMockup />
            </div>
          </div>
        </div>
      </section>

      {/* BENTO GRID: Semua Fitur Utama */}
      <section id="fitur" className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Semua fitur operasional konveksi dalam satu sistem
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-600">
              Dirancang khusus untuk alur kerja konveksi custom — dari pencatatan spesifikasi barang hingga pelaporan keuangan harian.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
            {/* Bento 1: Multi-item & Ongkir (Span 4) */}
            <div className="md:col-span-4 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  Pesanan Multi-Item &amp; Ongkos Kirim
                </h3>
                <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-xl">
                  Catat banyak produk dalam satu nomor order (lanyard, kaos, seragam) dengan satuan fleksibel (pcs, lusin, kodi, meter, roll), harga per unit, serta rincian ongkos kirim.
                </p>
              </div>

              <div
                data-ui="true"
                className="mt-6 rounded-xl bg-slate-50 border border-slate-200/70 p-4 space-y-2 text-xs sm:text-sm"
              >
                <div className="flex justify-between font-medium text-slate-800">
                  <span>1. Lanyard Printing 2cm (250 pcs)</span>
                  <span className="font-bold">Rp 2.125.000</span>
                </div>
                <div className="flex justify-between font-medium text-slate-800">
                  <span>2. ID Card Holder Kulit (250 pcs)</span>
                  <span className="font-bold">Rp 1.250.000</span>
                </div>
                <div className="flex justify-between text-slate-500 pt-2 border-t border-slate-200/80">
                  <span>Ongkos Kirim (Cargo)</span>
                  <span className="font-semibold text-slate-800">Rp 45.000</span>
                </div>
              </div>
            </div>

            {/* Bento 2: 4 Tahap Produksi (Span 2) */}
            <div className="md:col-span-2 bg-slate-900 text-white rounded-2xl p-6 sm:p-7 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-white/10 text-blue-400 flex items-center justify-center mb-4">
                  <Package className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold">4 Tahap Produksi</h3>
                <p className="mt-2 text-sm text-slate-300">
                  Pantau progres pengerjaan secara real-time tanpa perlu bolak-balik cek ke bagian produksi.
                </p>
              </div>

              <div className="mt-6 space-y-2">
                {[
                  { name: "PENDING", color: "bg-amber-400/20 text-amber-300" },
                  { name: "PRODUCTION", color: "bg-blue-500/25 text-blue-300" },
                  { name: "READY", color: "bg-emerald-500/25 text-emerald-300" },
                  { name: "COMPLETED", color: "bg-white/15 text-slate-200" },
                ].map((st) => (
                  <div
                    key={st.name}
                    className={`px-3 py-2 rounded-lg text-xs font-bold tracking-wide flex items-center justify-between ${st.color}`}
                  >
                    <span>{st.name}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  </div>
                ))}
              </div>
            </div>

            {/* Bento 3: Pembayaran Bertahap (Span 3) */}
            <div className="md:col-span-3 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                  <CreditCard className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  DP, Cicilan &amp; Sisa Tagihan Otomatis
                </h3>
                <p className="mt-2 text-sm sm:text-base text-slate-600">
                  Terima pembayaran bertahap (DP awal, cicilan, hingga pelunasan) via Transfer Bank, QRIS, atau Tunai. Sisa piutang terhitung otomatis setiap kali transaksi masuk.
                </p>
              </div>

              <div
                data-ui="true"
                className="mt-6 rounded-xl bg-slate-50 border border-slate-200/70 p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs text-slate-500">Terbayar</div>
                  <div className="text-base font-extrabold text-emerald-600">Rp 3.000.000</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500">Sisa Tagihan</div>
                  <div className="text-base font-extrabold text-amber-600">Rp 1.500.000</div>
                </div>
              </div>
            </div>

            {/* Bento 4: Kwitansi Cetak & PNG (Span 3) */}
            <div className="md:col-span-3 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                  <Printer className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  Kwitansi Cetak, Terbilang &amp; Ekspor PNG
                </h3>
                <p className="mt-2 text-sm sm:text-base text-slate-600">
                  Halaman khusus <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">/receipts/[id]</code> dengan generator kalimat terbilang rupiah otomatis, siap print maupun ekspor gambar PNG untuk dikirim via WhatsApp.
                </p>
              </div>

              <div
                data-ui="true"
                className="mt-6 rounded-xl bg-slate-50 border border-slate-200/70 p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span className="text-xs font-semibold text-slate-800">
                    &ldquo;Tiga Juta Rupiah&rdquo;
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-semibold">
                  Simpan PNG
                </span>
              </div>
            </div>

            {/* Bento 5: Analitik, Customer CRM, Filter & Dark Mode (Span 6) */}
            <div className="md:col-span-6 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-sm">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6">
                <div className="lg:col-span-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                      <SlidersHorizontal className="w-5 h-5" />
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                      <Moon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Analitik Omset, Data Pelanggan, Filter Tanggal &amp; Dark Mode
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-slate-600">
                    Pantau total omset, total terbayar, sisa piutang, dan grafik tren keuangan secara real-time. Lengkap dengan manajemen pelanggan (CRUD), filter periode tanggal, serta tampilan responsif dengan mode gelap &amp; terang.
                  </p>
                </div>

                <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-3" data-ui="true">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                    <div className="text-[11px] text-slate-500">Total Omset</div>
                    <div className="text-sm sm:text-base font-extrabold text-slate-900 mt-1">
                      Rp 48,5 Jt
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/70">
                    <div className="text-[11px] text-emerald-700">Terbayar</div>
                    <div className="text-sm sm:text-base font-extrabold text-emerald-800 mt-1">
                      Rp 39,2 Jt
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/70">
                    <div className="text-[11px] text-amber-700">Sisa Piutang</div>
                    <div className="text-sm sm:text-base font-extrabold text-amber-800 mt-1">
                      Rp 9,3 Jt
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/70">
                    <div className="text-[11px] text-blue-700">Omset Hari Ini</div>
                    <div className="text-sm sm:text-base font-extrabold text-blue-800 mt-1">
                      Rp 4,2 Jt
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ALUR KERJA: Tab-based Interactive Section */}
      <section id="alur-kerja" className="py-16 sm:py-24 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Alur kerja yang mengikuti ritme produksi
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Pilih setiap tahap di bawah untuk melihat bagaimana KonveksiHub menangani pesanan dari awal masuk hingga kwitansi terbit.
            </p>
          </div>

          {/* Pill Tabs */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {WORKFLOW_TABS.map((tab, idx) => (
              <button
                key={tab.short}
                type="button"
                onClick={() => setActiveStage(idx)}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  activeStage === idx
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-600/20"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                }`}
              >
                {tab.short}
              </button>
            ))}
          </div>

          {/* Split Preview Card */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
            <div className="lg:col-span-6 space-y-4">
              <span className="inline-block px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">
                {WORKFLOW_TABS[activeStage].short}
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                {WORKFLOW_TABS[activeStage].title}
              </h3>
              <p className="text-base text-slate-600 leading-relaxed">
                {WORKFLOW_TABS[activeStage].desc}
              </p>
              <div className="pt-2">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  <span>Coba langsung di Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center">
              <StageFragment stage={activeStage} />
            </div>
          </div>
        </div>
      </section>

      {/* SIMULASI INTERAKTIF */}
      <section id="simulasi" className="py-16 sm:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Simulasi pelunasan order otomatis
            </h2>
            <p className="mt-2 text-base text-slate-600">
              Coba langsung bagaimana status produksi dan sisa tagihan berubah otomatis saat pembayaran dilunasi.
            </p>
          </div>

          <InteractiveOrderSimulation />
        </div>
      </section>

      {/* TANYA JAWAB: Clean Accordion */}
      <section id="tanya-jawab" className="py-16 sm:py-24 bg-white border-t border-slate-200/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Pertanyaan yang sering diajukan
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-slate-200 bg-slate-50/50 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-slate-900 cursor-pointer hover:bg-slate-100/60 transition-colors"
                  >
                    <span className="text-sm sm:text-base">{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-blue-900 text-white p-8 sm:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 shadow-xl">
          <div className="max-w-2xl">
            <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-blue-200 text-xs font-semibold mb-3">
              KonveksiHub v2.0
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Siap kelola pesanan konveksi lebih terstruktur?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-300">
              Buka dashboard POS untuk mencoba langsung pencatatan order multi-item, pelacakan produksi, cicilan DP, dan cetak kwitansi.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-sm sm:text-base font-bold shrink-0 shadow-md transition-colors"
          >
            <span>Buka Dashboard POS</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <span>KonveksiHub v2.0</span>
            <span className="text-slate-300">·</span>
            <span className="font-normal text-slate-500">
              Portfolio Sistem POS &amp; Manajemen Order Konveksi
            </span>
          </div>
          <div className="flex items-center gap-6 font-medium">
            <Link href="/dashboard" className="hover:text-slate-900 transition-colors">
              Dashboard
            </Link>
            <a href="#fitur" className="hover:text-slate-900 transition-colors">
              Fitur
            </a>
            <a href="#alur-kerja" className="hover:text-slate-900 transition-colors">
              Alur Kerja
            </a>
            <a href="#tanya-jawab" className="hover:text-slate-900 transition-colors">
              Tanya Jawab
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
