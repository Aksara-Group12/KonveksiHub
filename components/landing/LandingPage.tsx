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
    desc: "Catat DP, cicilan ke-2, hingga pelunasan dengan metode Transfer Bank, QRIS, atau Tunai. Total terbayar dan sisa piutang langsung terhitung otomatis.",
  },
  {
    short: "4. Kwitansi PNG",
    title: "Terbitkan kwitansi cetak dengan kalimat terbilang",
    desc: "Setiap pembayaran menghasilkan kwitansi resmi siap print dengan nominal terbilang rupiah otomatis dan tombol ekspor gambar.",
  },
];

const FAQS = [
  {
    q: "Apakah mode Coba Demo aman dan tidak mengubah database?",
    a: "Ya. Seluruh data yang Anda inputkan di halaman Coba Demo (/demo) hanya disimpan sementara di localStorage browser Anda. Begitu Anda menutup tab atau keluar dari website, data inputan demo akan hilang otomatis.",
  },
  {
    q: "Apa saja yang bisa dicatat di setiap pesanan KonveksiHub?",
    a: "Setiap order mendukung banyak item sekaligus dengan jumlah, satuan (pcs, lusin, kodi, meter, roll), harga per unit, deskripsi & nominal ongkos kirim, serta catatan DP awal dan data pelanggan.",
  },
  {
    q: "Bagaimana cara kerja kwitansi otomatis dan terbilang?",
    a: "Setiap pesanan otomatis menghasilkan kwitansi dengan konversi nominal ke kalimat terbilang rupiah, detail item, riwayat pembayaran, serta tombol cetak dan ekspor ke format PNG.",
  },
  {
    q: "Apakah mendukung pembayaran DP dan cicilan bertahap?",
    a: "Ya. Anda bisa mencatat DP saat order dibuat lalu menambah cicilan atau pelunasan kapan saja lewat metode Transfer Bank, QRIS, Tunai, maupun metode custom. Sisa tagihan langsung diperbarui otomatis.",
  },
  {
    q: "Bagaimana cara memantau progres produksi dan omset harian?",
    a: "Dashboard menampilkan kartu ringkasan omset hari ini, total terbayar, sisa piutang, grafik tren keuangan, serta filter berdasarkan status produksi dan rentang tanggal.",
  },
];

export default function LandingPage() {
  const [activeStage, setActiveStage] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-[#F7FCF9] text-[#0C0C0C] selection:bg-[#229339] selection:text-white">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-[#F7FCF9]/90 backdrop-blur-md border-b border-emerald-900/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="Logo KonveksiHub"
              width={32}
              height={32}
              className="w-8 h-8 object-contain rounded-lg"
            />
            <span className="font-extrabold text-lg tracking-tight text-[#0C0C0C]">
              KonveksiHub
            </span>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#AEE5BA]/60 text-[#285B1F]">
              v2.0
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5F5F5F]"
          >
            <a href="#fitur" className="hover:text-[#0C0C0C] transition-colors">
              Fitur
            </a>
            <a href="#alur-kerja" className="hover:text-[#0C0C0C] transition-colors">
              Alur Kerja
            </a>
            <a href="#simulasi" className="hover:text-[#0C0C0C] transition-colors">
              Simulasi
            </a>
            <a href="#tanya-jawab" className="hover:text-[#0C0C0C] transition-colors">
              Tanya Jawab
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#229339] hover:bg-[#285B1F] text-white text-sm font-semibold shadow-sm transition-all"
            >
              <span>Coba Demo</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* HERO: ClaPos Mint Split POS Layout */}
      <section className="relative overflow-hidden pt-12 pb-16 sm:pt-20 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-10">
            {/* Left copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#AEE5BA]/45 border border-[#229339]/25 text-[#285B1F] text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-[#229339]" />
                <span>Sistem POS &amp; Manajemen Order Konveksi v2.0</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0C0C0C] leading-[1.1]">
                Kelola order konveksi lebih cepat, rapi, dan tanpa tagihan terlewat.
              </h1>

              <p className="text-base sm:text-lg text-[#5F5F5F] leading-relaxed max-w-xl">
                Satu dashboard POS terintegrasi untuk mencatat pesanan custom multi-item, memantau 4 tahap produksi, mengelola DP &amp; cicilan, hingga mencetak kwitansi otomatis.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#229339] hover:bg-[#285B1F] text-white text-sm sm:text-base font-semibold shadow-md shadow-emerald-900/15 transition-all"
                >
                  <span>Coba Demo Gratis</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#fitur"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#AEE5BA]/20 text-[#0C0C0C] border border-emerald-900/15 text-sm sm:text-base font-semibold transition-all"
                >
                  <span>Jelajahi Fitur</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm text-[#5F5F5F]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#229339]" /> Multi-item &amp; Ongkir
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#229339]" /> Cicilan DP Otomatis
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#229339]" /> Demo di localStorage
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
            <span className="inline-block px-3 py-1 rounded-full bg-[#AEE5BA]/50 text-[#285B1F] text-xs font-bold mb-3">
              Fitur Lengkap
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0C0C0C]">
              Semua fitur operasional konveksi dalam satu sistem
            </h2>
            <p className="mt-3 text-base sm:text-lg text-[#5F5F5F]">
              Dirancang khusus untuk alur kerja konveksi custom — dari pencatatan spesifikasi barang hingga pelaporan keuangan harian.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
            {/* Bento 1: Multi-item & Ongkir (Span 4) */}
            <div className="md:col-span-4 bg-white rounded-3xl border border-emerald-900/10 p-6 sm:p-7 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-[#AEE5BA]/45 text-[#285B1F] flex items-center justify-center mb-4">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-[#0C0C0C]">
                  Pesanan Multi-Item &amp; Ongkos Kirim
                </h3>
                <p className="mt-2 text-sm sm:text-base text-[#5F5F5F] max-w-xl">
                  Catat banyak produk dalam satu nomor order (lanyard, kaos, seragam) dengan satuan fleksibel (pcs, lusin, kodi, meter, roll), harga per unit, serta rincian ongkos kirim.
                </p>
              </div>

              <div
                data-ui="true"
                className="mt-6 rounded-2xl bg-[#F7FCF9] border border-emerald-900/10 p-4 space-y-2 text-xs sm:text-sm"
              >
                <div className="flex justify-between font-medium text-[#0C0C0C]">
                  <span>1. Lanyard Printing 2cm (250 pcs)</span>
                  <span className="font-bold">Rp 2.125.000</span>
                </div>
                <div className="flex justify-between font-medium text-[#0C0C0C]">
                  <span>2. ID Card Holder Kulit (250 pcs)</span>
                  <span className="font-bold">Rp 1.250.000</span>
                </div>
                <div className="flex justify-between text-[#5F5F5F] pt-2 border-t border-emerald-900/10">
                  <span>Ongkos Kirim (Cargo)</span>
                  <span className="font-semibold text-[#0C0C0C]">Rp 45.000</span>
                </div>
              </div>
            </div>

            {/* Bento 2: 4 Tahap Produksi (Span 2 - Dark Charcoal #0C0C0C) */}
            <div className="md:col-span-2 bg-[#0C0C0C] text-white rounded-3xl p-6 sm:p-7 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-white/10 text-[#AEE5BA] flex items-center justify-center mb-4">
                  <Package className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold">4 Tahap Produksi</h3>
                <p className="mt-2 text-sm text-neutral-300">
                  Pantau progres pengerjaan secara real-time tanpa perlu bolak-balik cek ke bagian produksi.
                </p>
              </div>

              <div className="mt-6 space-y-2">
                {[
                  { name: "PENDING", color: "bg-[#A97D4A]/25 text-[#e6c299]" },
                  { name: "PRODUCTION", color: "bg-[#AEE5BA]/20 text-[#AEE5BA]" },
                  { name: "READY", color: "bg-[#229339]/35 text-[#AEE5BA]" },
                  { name: "COMPLETED", color: "bg-white/15 text-neutral-200" },
                ].map((st) => (
                  <div
                    key={st.name}
                    className={`px-3 py-2 rounded-xl text-xs font-bold tracking-wide flex items-center justify-between ${st.color}`}
                  >
                    <span>{st.name}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  </div>
                ))}
              </div>
            </div>

            {/* Bento 3: Pembayaran Bertahap (Span 3) */}
            <div className="md:col-span-3 bg-white rounded-3xl border border-emerald-900/10 p-6 sm:p-7 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-[#AEE5BA]/45 text-[#285B1F] flex items-center justify-center mb-4">
                  <CreditCard className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-[#0C0C0C]">
                  DP, Cicilan &amp; Sisa Tagihan Otomatis
                </h3>
                <p className="mt-2 text-sm sm:text-base text-[#5F5F5F]">
                  Terima pembayaran bertahap (DP awal, cicilan, hingga pelunasan) via Transfer Bank, QRIS, atau Tunai. Sisa piutang terhitung otomatis setiap kali transaksi masuk.
                </p>
              </div>

              <div
                data-ui="true"
                className="mt-6 rounded-2xl bg-[#F7FCF9] border border-emerald-900/10 p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs text-[#5F5F5F]">Terbayar</div>
                  <div className="text-base font-extrabold text-[#229339]">Rp 3.000.000</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-[#5F5F5F]">Sisa Tagihan</div>
                  <div className="text-base font-extrabold text-[#A97D4A]">Rp 1.500.000</div>
                </div>
              </div>
            </div>

            {/* Bento 4: Kwitansi Cetak & PNG (Span 3) */}
            <div className="md:col-span-3 bg-white rounded-3xl border border-emerald-900/10 p-6 sm:p-7 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-[#AEE5BA]/45 text-[#285B1F] flex items-center justify-center mb-4">
                  <Printer className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-[#0C0C0C]">
                  Kwitansi Cetak, Terbilang &amp; Ekspor PNG
                </h3>
                <p className="mt-2 text-sm sm:text-base text-[#5F5F5F]">
                  Kwitansi otomatis dengan generator kalimat terbilang rupiah, siap print maupun ekspor gambar PNG untuk dikirim langsung ke pelanggan.
                </p>
              </div>

              <div
                data-ui="true"
                className="mt-6 rounded-2xl bg-[#F7FCF9] border border-emerald-900/10 p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-[#229339] shrink-0" />
                  <span className="text-xs font-semibold text-[#0C0C0C]">
                    &ldquo;Tiga Juta Rupiah&rdquo;
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#229339] text-white text-xs font-semibold">
                  Simpan PNG
                </span>
              </div>
            </div>

            {/* Bento 5: Analitik, Customer CRM, Filter & Dark Mode (Span 6) */}
            <div className="md:col-span-6 bg-white rounded-3xl border border-emerald-900/10 p-6 sm:p-7 shadow-sm">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6">
                <div className="lg:col-span-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[#AEE5BA]/45 text-[#285B1F] flex items-center justify-center">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-[#F7FCF9] border border-emerald-900/10 text-[#0C0C0C] flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-[#F7FCF9] border border-emerald-900/10 text-[#0C0C0C] flex items-center justify-center">
                      <SlidersHorizontal className="w-5 h-5" />
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-[#0C0C0C] text-[#AEE5BA] flex items-center justify-center">
                      <Moon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-[#0C0C0C]">
                    Analitik Omset, Data Pelanggan, Filter Tanggal &amp; Dark Mode
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-[#5F5F5F]">
                    Pantau total omset, total terbayar, sisa piutang, dan grafik tren keuangan secara real-time. Lengkap dengan manajemen pelanggan (CRUD), filter periode tanggal, serta tampilan responsif dengan mode gelap &amp; terang.
                  </p>
                </div>

                <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-3" data-ui="true">
                  <div className="p-3.5 rounded-2xl bg-[#F7FCF9] border border-emerald-900/10">
                    <div className="text-[11px] text-[#5F5F5F]">Total Omset</div>
                    <div className="text-sm sm:text-base font-extrabold text-[#0C0C0C] mt-1">
                      Rp 48,5 Jt
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#AEE5BA]/35 border border-[#229339]/25">
                    <div className="text-[11px] text-[#285B1F]">Terbayar</div>
                    <div className="text-sm sm:text-base font-extrabold text-[#229339] mt-1">
                      Rp 39,2 Jt
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/80">
                    <div className="text-[11px] text-[#A97D4A]">Sisa Piutang</div>
                    <div className="text-sm sm:text-base font-extrabold text-[#A97D4A] mt-1">
                      Rp 9,3 Jt
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#0C0C0C] text-white">
                    <div className="text-[11px] text-neutral-300">Hari Ini</div>
                    <div className="text-sm sm:text-base font-extrabold text-[#AEE5BA] mt-1">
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
      <section id="alur-kerja" className="py-16 sm:py-24 bg-white border-y border-emerald-900/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0C0C0C]">
              Alur kerja yang mengikuti ritme produksi
            </h2>
            <p className="mt-3 text-base text-[#5F5F5F]">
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
                    ? "bg-[#229339] text-white shadow-sm"
                    : "bg-[#F7FCF9] border border-emerald-900/10 text-[#5F5F5F] hover:text-[#0C0C0C]"
                }`}
              >
                {tab.short}
              </button>
            ))}
          </div>

          {/* Split Preview Card */}
          <div className="bg-[#F7FCF9] border border-emerald-900/10 rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
            <div className="lg:col-span-6 space-y-4">
              <span className="inline-block px-3 py-1 rounded-full bg-[#AEE5BA]/60 text-[#285B1F] text-xs font-bold">
                {WORKFLOW_TABS[activeStage].short}
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0C0C0C] leading-tight">
                {WORKFLOW_TABS[activeStage].title}
              </h3>
              <p className="text-base text-[#5F5F5F] leading-relaxed">
                {WORKFLOW_TABS[activeStage].desc}
              </p>
              <div className="pt-2">
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#229339] hover:text-[#285B1F]"
                >
                  <span>Coba langsung di Mode Demo</span>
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
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0C0C0C]">
              Simulasi pelunasan order otomatis
            </h2>
            <p className="mt-2 text-base text-[#5F5F5F]">
              Coba langsung bagaimana status produksi dan sisa tagihan berubah otomatis saat pembayaran dilunasi.
            </p>
          </div>

          <InteractiveOrderSimulation />
        </div>
      </section>

      {/* TANYA JAWAB: Clean Accordion */}
      <section id="tanya-jawab" className="py-16 sm:py-24 bg-white border-t border-emerald-900/10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0C0C0C]">
              Pertanyaan yang sering diajukan
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-emerald-900/10 bg-[#F7FCF9] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-[#0C0C0C] cursor-pointer hover:bg-[#AEE5BA]/20 transition-colors"
                  >
                    <span className="text-sm sm:text-base">{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#5F5F5F] shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm sm:text-base text-[#5F5F5F] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA BANNER (ClaPos #0C0C0C + #285B1F + #AEE5BA) */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto rounded-3xl bg-gradient-to-r from-[#0C0C0C] via-[#142d1a] to-[#285B1F] text-white p-8 sm:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 shadow-xl">
          <div className="max-w-2xl">
            <span className="inline-block px-3 py-1 rounded-full bg-[#AEE5BA]/20 text-[#AEE5BA] text-xs font-semibold mb-3">
              KonveksiHub v2.0 · Mode Demo
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Siap mencoba alur POS KonveksiHub langsung di browser?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-neutral-300">
              Coba input order, ubah status produksi, catat cicilan DP, dan cetak kwitansi. Semua data demo hanya tersimpan di localStorage dan otomatis hilang saat Anda keluar.
            </p>
          </div>
          <Link
            href="/demo"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#AEE5BA] text-[#0C0C0C] hover:bg-white text-sm sm:text-base font-bold shrink-0 shadow-md transition-colors"
          >
            <span>Buka Demo POS</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-emerald-900/10 bg-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#5F5F5F]">
          <div className="flex items-center gap-2 font-semibold text-[#0C0C0C]">
            <span>KonveksiHub v2.0</span>
            <span className="text-emerald-900/20">·</span>
            <span className="font-normal text-[#5F5F5F]">
              Portfolio Sistem POS &amp; Manajemen Order Konveksi
            </span>
          </div>
          <div className="flex items-center gap-6 font-medium">
            <Link href="/demo" className="hover:text-[#229339] transition-colors">
              Coba Demo
            </Link>
            <a href="#fitur" className="hover:text-[#229339] transition-colors">
              Fitur
            </a>
            <a href="#alur-kerja" className="hover:text-[#229339] transition-colors">
              Alur Kerja
            </a>
            <a href="#tanya-jawab" className="hover:text-[#229339] transition-colors">
              Tanya Jawab
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
