"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  FileText,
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
    desc: "Tambahkan beberapa produk sekaligus dengan satuan fleksibel (pcs, lusin, kodi, meter), ongkos kirim, dan nominal DP awal yang langsung terhubung ke data pelanggan.",
  },
  {
    short: "2. Pantau Produksi",
    title: "Lacak status produksi dari antrean hingga siap ambil",
    desc: "Setiap pesanan melewati status PENDING, PRODUCTION, READY, hingga COMPLETED sehingga tim produksi dan admin selalu melihat status yang sama.",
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
      {/* Navbar (ClaPos style: logo left, centered links with active indicator, outlined CTA right) */}
      <header className="sticky top-0 z-40 bg-[#F7FCF9]/95 backdrop-blur-sm border-b border-emerald-900/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2.5 shrink-0">
            <img
              src="/logo.png"
              alt="Logo KonveksiHub"
              width={28}
              height={28}
              className="w-7 h-7 object-contain rounded-md"
            />
            <span className="font-bold text-lg tracking-tight text-[#0C0C0C]">
              KonveksiHub
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-8 text-sm font-medium text-[#5F5F5F]"
          >
            <a
              href="#"
              className="relative text-[#0C0C0C] font-semibold py-1"
            >
              <span>Beranda</span>
              <span
                aria-hidden="true"
                className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-5 h-[3px] rounded-full bg-[#229339]"
              />
            </a>
            <a href="#fitur" className="hover:text-[#0C0C0C] transition-colors">
              Fitur
            </a>
            <a href="#alur-kerja" className="hover:text-[#0C0C0C] transition-colors">
              Alur Kerja
            </a>
            <a href="#tanya-jawab" className="hover:text-[#0C0C0C] transition-colors">
              Tanya Jawab
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <Link
              href="/demo"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-white hover:bg-[#AEE5BA]/20 text-[#0C0C0C] border border-emerald-900/15 text-sm font-semibold transition-colors"
            >
              Coba Demo
            </Link>
          </div>
        </div>
      </header>

      {/* HERO: Centered ClaPos Header + Interactive POS Preview */}
      <section className="pt-14 pb-16 sm:pt-20 sm:pb-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Pill announcement badge */}
          <div className="inline-flex items-center gap-2.5 p-1 pr-4 rounded-full bg-white border border-emerald-900/10 mb-7">
            <span className="px-3 py-1 rounded-full bg-[#229339] text-white text-xs font-semibold">
              v2.0
            </span>
            <span className="text-xs sm:text-sm font-medium text-[#5F5F5F]">
              POS &amp; Manajemen Order Konveksi
            </span>
          </div>

          {/* Centered 2-line Headline with green accent */}
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-[#0C0C0C] leading-[1.12]">
            Kelola Order{" "}
            <span className="text-[#229339]">Konveksi</span>
            <br />
            Dalam Satu Sistem
          </h1>

          {/* Centered Subtitle */}
          <p className="mt-5 text-base sm:text-lg text-[#5F5F5F] leading-relaxed max-w-2xl mx-auto">
            Catat pesanan custom multi-item, pantau 4 tahap produksi, kelola cicilan DP, hingga cetak kwitansi otomatis tanpa selisih.
          </p>

          {/* Centered Dual CTAs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#229339] hover:bg-[#285B1F] text-white text-sm sm:text-base font-semibold transition-colors"
            >
              <span>Coba Demo</span>
            </Link>
            <a
              href="#fitur"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white hover:bg-[#AEE5BA]/20 text-[#0C0C0C] border border-emerald-900/15 text-sm sm:text-base font-semibold transition-colors"
            >
              <span>Lihat Fitur</span>
            </a>
          </div>

          {/* Centered Interactive POS Mockup below Hero */}
          <div className="mt-14 max-w-3xl mx-auto text-left">
            <HeroPosMockup />
          </div>
        </div>
      </section>

      {/* FITUR UTAMA: Flat, asymmetric hierarchy without nested boxes or icon squares */}
      <section id="fitur" className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0C0C0C]">
              Dibangun untuk alur kerja konveksi custom
            </h2>
            <p className="mt-3 text-base sm:text-lg text-[#5F5F5F]">
              Mulai dari input spesifikasi barang, pemantauan produksi, hingga kwitansi siap cetak.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
            {/* Feature 1: Multi-item & Ongkir (Span 4) */}
            <div className="md:col-span-4 bg-white rounded-3xl border border-emerald-900/10 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#229339]">
                  Manajemen Order
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-[#0C0C0C] mt-1.5">
                  Pesanan Multi-Item &amp; Ongkos Kirim
                </h3>
                <p className="mt-2 text-sm sm:text-base text-[#5F5F5F] max-w-xl">
                  Satu nomor order dapat menampung banyak item (lanyard, kaos, seragam) dengan satuan pcs, lusin, kodi, meter, atau roll, ditambah rincian ongkos kirim.
                </p>
              </div>

              <div
                data-ui="true"
                className="mt-6 pt-4 border-t border-emerald-900/10 space-y-2 text-xs sm:text-sm"
              >
                <div className="flex justify-between font-medium text-[#0C0C0C]">
                  <span>1. Lanyard Printing 2cm (250 pcs)</span>
                  <span className="font-bold">Rp 2.125.000</span>
                </div>
                <div className="flex justify-between font-medium text-[#0C0C0C]">
                  <span>2. ID Card Holder Kulit (250 pcs)</span>
                  <span className="font-bold">Rp 1.250.000</span>
                </div>
                <div className="flex justify-between text-[#5F5F5F] pt-1">
                  <span>Ongkos Kirim (Cargo)</span>
                  <span className="font-semibold text-[#0C0C0C]">Rp 45.000</span>
                </div>
              </div>
            </div>

            {/* Feature 2: 4 Tahap Produksi (Span 2 - Dark Charcoal #0C0C0C) */}
            <div className="md:col-span-2 bg-[#0C0C0C] text-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#AEE5BA]">
                  Tracking Produksi
                </span>
                <h3 className="text-xl font-bold mt-1.5">4 Tahap Produksi</h3>
                <p className="mt-2 text-sm text-neutral-300">
                  Pantau status pengerjaan secara real-time tanpa bolak-balik cek ke gudang.
                </p>
              </div>

              <div className="mt-6 space-y-2">
                {[
                  { name: "PENDING", color: "bg-[#A97D4A]/25 text-[#e6c299]" },
                  { name: "PRODUCTION", color: "bg-[#AEE5BA]/20 text-[#AEE5BA]" },
                  { name: "READY", color: "bg-[#229339]/40 text-[#AEE5BA]" },
                  { name: "COMPLETED", color: "bg-white/15 text-neutral-200" },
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

            {/* Feature 3: Pembayaran Bertahap (Span 3) */}
            <div className="md:col-span-3 bg-white rounded-3xl border border-emerald-900/10 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#229339]">
                  Pembayaran
                </span>
                <h3 className="text-xl font-bold text-[#0C0C0C] mt-1.5">
                  DP, Cicilan &amp; Sisa Tagihan Otomatis
                </h3>
                <p className="mt-2 text-sm sm:text-base text-[#5F5F5F]">
                  Catat DP awal, cicilan, dan pelunasan via Transfer Bank, QRIS, atau Tunai. Sisa piutang terhitung otomatis setiap kali pembayaran masuk.
                </p>
              </div>

              <div
                data-ui="true"
                className="mt-6 pt-4 border-t border-emerald-900/10 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs text-[#5F5F5F]">Terbayar</div>
                  <div className="text-lg font-extrabold text-[#229339]">Rp 3.000.000</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-[#5F5F5F]">Sisa Tagihan</div>
                  <div className="text-lg font-extrabold text-[#A97D4A]">Rp 1.500.000</div>
                </div>
              </div>
            </div>

            {/* Feature 4: Kwitansi Cetak & PNG (Span 3) */}
            <div className="md:col-span-3 bg-white rounded-3xl border border-emerald-900/10 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#229339]">
                  Dokumen &amp; Cetak
                </span>
                <h3 className="text-xl font-bold text-[#0C0C0C] mt-1.5">
                  Kwitansi Cetak, Terbilang &amp; Ekspor PNG
                </h3>
                <p className="mt-2 text-sm sm:text-base text-[#5F5F5F]">
                  Kwitansi otomatis dengan generator kalimat terbilang rupiah, siap print maupun ekspor gambar PNG untuk dikirim langsung ke pelanggan.
                </p>
              </div>

              <div
                data-ui="true"
                className="mt-6 pt-4 border-t border-emerald-900/10 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#229339] shrink-0" />
                  <span className="text-xs sm:text-sm font-semibold text-[#0C0C0C]">
                    &ldquo;Tiga Juta Rupiah&rdquo;
                  </span>
                </div>
                <span className="px-3 py-1 rounded-lg bg-[#229339] text-white text-xs font-semibold">
                  Simpan PNG
                </span>
              </div>
            </div>

            {/* Feature 5: Analitik, Customer CRM, Filter & Dark Mode (Span 6) */}
            <div className="md:col-span-6 bg-white rounded-3xl border border-emerald-900/10 p-6 sm:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6">
                <div className="lg:col-span-6">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#229339]">
                    Ringkasan &amp; Utilitas
                  </span>
                  <h3 className="text-xl font-bold text-[#0C0C0C] mt-1.5">
                    Analitik Omset, Data Pelanggan, Filter Tanggal &amp; Dark Mode
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-[#5F5F5F]">
                    Pantau total omset, total terbayar, sisa piutang, dan grafik tren keuangan. Lengkap dengan manajemen pelanggan (CRUD), filter periode tanggal, serta mode gelap &amp; terang.
                  </p>
                </div>

                <div
                  className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-3"
                  data-ui="true"
                >
                  <div className="p-3.5 rounded-2xl bg-[#F7FCF9]">
                    <div className="text-[11px] text-[#5F5F5F]">Total Omset</div>
                    <div className="text-sm sm:text-base font-extrabold text-[#0C0C0C] mt-1">
                      Rp 48,5 Jt
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#AEE5BA]/35">
                    <div className="text-[11px] text-[#285B1F]">Terbayar</div>
                    <div className="text-sm sm:text-base font-extrabold text-[#229339] mt-1">
                      Rp 39,2 Jt
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-amber-50">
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
              Empat tahap dari order masuk hingga kwitansi
            </h2>
            <p className="mt-3 text-base text-[#5F5F5F]">
              Pilih tiap tahap di bawah untuk melihat bagaimana KonveksiHub menangani pesanan di setiap fase.
            </p>
          </div>

          {/* Pill Tabs */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {WORKFLOW_TABS.map((tab, idx) => (
              <button
                key={tab.short}
                type="button"
                onClick={() => setActiveStage(idx)}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  activeStage === idx
                    ? "bg-[#229339] text-white"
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
              <span className="inline-block px-3 py-1 rounded-md bg-[#AEE5BA]/60 text-[#285B1F] text-xs font-bold">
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
              Klik tombol di kartu bawah untuk melihat perubahan status dan sisa tagihan secara langsung.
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
        <div className="max-w-7xl mx-auto rounded-3xl bg-gradient-to-r from-[#0C0C0C] via-[#142d1a] to-[#285B1F] text-white p-8 sm:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <span className="inline-block px-3 py-1 rounded-md bg-[#AEE5BA]/20 text-[#AEE5BA] text-xs font-semibold mb-3">
              KonveksiHub v2.0 · Mode Demo
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Coba langsung alur POS KonveksiHub di browser
            </h2>
            <p className="mt-3 text-sm sm:text-base text-neutral-300">
              Input order baru, ubah status produksi, catat cicilan DP, dan cetak kwitansi. Seluruh data demo hanya disimpan di localStorage dan otomatis terhapus saat Anda keluar.
            </p>
          </div>
          <Link
            href="/demo"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#AEE5BA] text-[#0C0C0C] hover:bg-white text-sm sm:text-base font-bold shrink-0 transition-colors"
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
