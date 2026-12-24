"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  SolarAltArrowDown,
  SolarArrowRight,
  SolarBox,
  SolarCard,
  SolarDocumentText,
  SolarGraphUp,
  SolarPrinter,
} from "./SolarIcons";
import {
  HeroOrderCalculator,
  StageFragment,
  InteractiveOrderSimulation,
} from "./LandingFragments";
import WiseNavbar from "./WiseNavbar";
import {
  AnimatedContent,
  BlurText,
  CountUp,
  FadeContent,
} from "./ScrollReveal";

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
    <div
      className="min-h-screen bg-white text-[#0E0F0C] selection:bg-[#8BD3E6] selection:text-[#0E0F0C]"
      style={{ fontFamily: "var(--font-inter), 'Inter', sans-serif" }}
    >
      {/* WISE-STYLE NAVBAR WITH SMOOTH HOVER MEGA-DROPDOWN */}
      <WiseNavbar />

      {/* WISE-STYLE HERO: Pure White Ground, Massive Mona Sans Uppercase Headline */}
      <section className="pt-10 pb-20 sm:pt-16 sm:pb-24 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs sm:text-sm font-medium text-[#454745] mb-5">
            <span>KonveksiHub</span>
            <span aria-hidden="true">·</span>
            <span>Multi-Item &amp; Ongkir</span>
            <span aria-hidden="true">·</span>
            <span>DP &amp; Kwitansi PNG</span>
          </div>

          <h1
            className="text-4xl sm:text-6xl lg:text-[80px] font-black uppercase tracking-[-0.03em] text-[#0E0F0C] leading-[0.95]"
            style={{ fontFamily: "'Mona Sans', 'Inter', sans-serif" }}
          >
            <BlurText text="KELOLA ORDER" delay={55} />
            <br />
            <BlurText text="KONVEKSI TANPA" delay={55} />
            <br />
            <BlurText text="TAGIHAN TERLEWAT" delay={55} />
          </h1>

          <FadeContent delay={180} blur={false}>
            <p className="mt-6 text-base sm:text-lg text-[#454745] leading-relaxed max-w-xl mx-auto">
              Catat pesanan custom multi-item, pantau 4 tahap produksi, kelola cicilan DP, dan cetak kwitansi terbilang otomatis dalam satu sistem.
            </p>
          </FadeContent>

          <FadeContent delay={260} blur={false}>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm sm:text-base font-bold transition-colors"
              >
                <span>Coba Demo Gratis</span>
                <SolarArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#fitur"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white hover:bg-[#F5F6F7] text-[#0E0F0C] border border-[#E2E5E8] text-sm sm:text-base font-semibold transition-colors"
              >
                <span>Lihat Fitur</span>
              </a>
            </div>
          </FadeContent>

          <AnimatedContent distance={32} delay={320} scale={0.98}>
            <div id="kalkulator" className="mt-14 max-w-lg mx-auto text-left scroll-mt-24">
              <HeroOrderCalculator />
            </div>
          </AnimatedContent>
        </div>
      </section>

      {/* CLEAN 3-COLUMN PILLARS STRIP */}
      <section className="py-12 bg-[#F5F6F7] border-y border-[#E2E5E8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <AnimatedContent delay={0} distance={20}>
            <div className="flex items-start gap-3.5">
              <SolarBox className="w-6 h-6 text-[#0066FF] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-bold text-[#0E0F0C]">Multi-Item &amp; Ongkos Kirim</h2>
                <p className="text-sm text-[#454745] mt-1">
                  Satukan berbagai produk, satuan fleksibel, dan rincian ongkir dalam satu nomor order.
                </p>
              </div>
            </div>
          </AnimatedContent>
          <AnimatedContent delay={100} distance={20}>
            <div className="flex items-start gap-3.5">
              <SolarCard className="w-6 h-6 text-[#0066FF] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-bold text-[#0E0F0C]">DP &amp; Cicilan Bertahap</h2>
                <p className="text-sm text-[#454745] mt-1">
                  Setiap pembayaran langsung memotong sisa tagihan dan memperbarui status lunas otomatis.
                </p>
              </div>
            </div>
          </AnimatedContent>
          <AnimatedContent delay={200} distance={20}>
            <div className="flex items-start gap-3.5">
              <SolarPrinter className="w-6 h-6 text-[#0066FF] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-bold text-[#0E0F0C]">Kwitansi Terbilang &amp; PNG</h2>
                <p className="text-sm text-[#454745] mt-1">
                  Halaman cetak siap print dengan kalimat terbilang rupiah otomatis dan ekspor gambar.
                </p>
              </div>
            </div>
          </AnimatedContent>
        </div>
      </section>

      {/* FITUR UTAMA (Clean Flat White Canvas, Zero Gradients) */}
      <section id="fitur" className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <FadeContent>
            <div className="max-w-2xl mb-10">
              <h2
                className="text-2xl sm:text-4xl font-black tracking-tight text-[#0E0F0C]"
                style={{ fontFamily: "'Mona Sans', 'Inter', sans-serif" }}
              >
                <BlurText text="Semua fitur operasional konveksi dalam satu alur" delay={40} />
              </h2>
              <p className="mt-3 text-base sm:text-lg text-[#454745]">
                Mulai dari input spesifikasi barang, pemantauan produksi, hingga laporan omset harian.
              </p>
            </div>
          </FadeContent>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <AnimatedContent delay={0} className="lg:col-span-7">
              <div className="bg-[#F5F6F7] rounded-3xl p-6 sm:p-8 h-full flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0066FF]">
                    Pesanan &amp; Pelanggan
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#0E0F0C] mt-1.5">
                    Catat Multi-Item, Ongkir, dan Riwayat Pelanggan
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-[#454745] max-w-xl">
                    Kelola database pelanggan (CRUD) yang terhubung langsung ke setiap pesanan custom dengan banyak item, satuan pcs/lusin/kodi/meter/roll, dan ongkos kirim.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#E2E5E8] space-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between font-semibold text-[#0E0F0C]">
                    <span>1. Lanyard Printing 2cm (250 pcs)</span>
                    <span>Rp 2.125.000</span>
                  </div>
                  <div className="flex justify-between font-semibold text-[#0E0F0C]">
                    <span>2. ID Card Holder Kulit (250 pcs)</span>
                    <span>Rp 1.250.000</span>
                  </div>
                  <div className="flex justify-between text-[#454745] pt-1">
                    <span>Ongkos Kirim (Cargo)</span>
                    <span className="font-bold text-[#0E0F0C]">Rp 45.000</span>
                  </div>
                </div>
              </div>
            </AnimatedContent>

            <AnimatedContent delay={120} className="lg:col-span-5">
              <div className="bg-[#0066FF] text-white rounded-3xl p-6 sm:p-8 h-full flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-white/80">
                    Tracking Produksi
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold mt-1.5">
                    4 Tahap Produksi Real-Time
                  </h3>
                  <p className="mt-2 text-sm text-white/85">
                    Pantau status pengerjaan dari antrean hingga siap diambil tanpa tanya ke bagian produksi.
                  </p>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-2.5">
                  {["PENDING", "PRODUCTION", "READY", "COMPLETED"].map((st) => (
                    <div
                      key={st}
                      className="px-3.5 py-2.5 rounded-xl bg-white text-[#0E0F0C] text-xs font-extrabold tracking-wide text-center"
                    >
                      {st}
                    </div>
                  ))}
                </div>
              </div>
            </AnimatedContent>
          </div>

          {/* Clean Soft Ice-Blue Band (#EFF6FF), Bright & Harmonious */}
          <AnimatedContent delay={80} scale={0.99}>
            <div className="bg-[#EFF6FF] text-[#0E0F0C] rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 border border-[#0066FF]/15">
            <div className="lg:col-span-6 space-y-3">
              <span className="block text-xs font-bold uppercase tracking-wider text-[#0066FF]">
                Pembayaran &amp; Kwitansi
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold leading-tight text-[#0E0F0C]">
                Pembayaran bertahap dengan kwitansi terbilang otomatis
              </h3>
              <p className="text-sm sm:text-base text-[#454745] leading-relaxed">
                Catat DP awal, cicilan, dan pelunasan lewat Transfer Bank, QRIS, atau Tunai. Setiap pembayaran langsung menghasilkan kwitansi siap cetak lengkap dengan kalimat terbilang rupiah dan ekspor PNG.
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-[#E2E5E8]">
                <SolarCard className="w-6 h-6 text-[#0066FF] mb-3" />
                <div className="text-xs text-[#454745]">Sisa Tagihan Otomatis</div>
                <div className="text-xl font-extrabold text-[#0E0F0C] mt-1">Rp 1.500.000</div>
                <div className="text-xs font-semibold text-[#0066FF] mt-1">Dari DP Rp 3.000.000</div>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-[#E2E5E8] text-[#0E0F0C]">
                <SolarDocumentText className="w-6 h-6 text-[#0066FF] mb-3" />
                <div className="text-xs text-[#454745]">Terbilang Otomatis</div>
                <div className="text-sm font-extrabold mt-1 leading-snug">
                  &ldquo;Tiga Juta Rupiah&rdquo;
                </div>
                <div className="text-xs font-bold text-[#0066FF] mt-2">Siap Cetak &amp; PNG</div>
              </div>
            </div>
          </div>
          </AnimatedContent>

          {/* Analitik & Filter */}
          <AnimatedContent delay={100}>
            <div className="bg-[#F5F6F7] rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 items-center gap-6">
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0066FF]">
                  <SolarGraphUp className="w-4 h-4" />
                  <span>Analitik &amp; Filter</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#0E0F0C] mt-1.5">
                  Ringkasan Omset, Grafik Tren &amp; Mode Gelap/Terang
                </h3>
                <p className="mt-2 text-sm sm:text-base text-[#454745]">
                  Pantau total omset, total terbayar, sisa piutang, dan omset hari ini dengan filter periode tanggal serta tampilan responsif di desktop maupun HP.
                </p>
              </div>
              <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-white border border-[#E2E5E8]">
                  <div className="text-[11px] text-[#454745]">Total Omset</div>
                  <div className="text-sm sm:text-base font-extrabold text-[#0E0F0C] mt-1">
                    <CountUp to={48.5} prefix="Rp " suffix=" Jt" />
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-[#E2E5E8]">
                  <div className="text-[11px] text-[#454745]">Terbayar</div>
                  <div className="text-sm sm:text-base font-extrabold text-[#0066FF] mt-1">
                    <CountUp to={39.2} prefix="Rp " suffix=" Jt" />
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-[#E2E5E8]">
                  <div className="text-[11px] text-[#454745]">Piutang</div>
                  <div className="text-sm sm:text-base font-extrabold text-[#0066FF] mt-1">
                    <CountUp to={9.3} prefix="Rp " suffix=" Jt" />
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#EFF6FF] border border-[#0066FF]/15">
                  <div className="text-[11px] text-[#0066FF] font-semibold">Hari Ini</div>
                  <div className="text-sm sm:text-base font-extrabold text-[#0066FF] mt-1">
                    <CountUp to={4.2} prefix="Rp " suffix=" Jt" />
                  </div>
                </div>
              </div>
            </div>
          </AnimatedContent>
        </div>
      </section>

      {/* ALUR KERJA */}
      <section id="alur-kerja" className="py-16 sm:py-24 bg-[#F5F6F7] border-y border-[#E2E5E8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeContent>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2
                className="text-2xl sm:text-4xl font-black tracking-tight text-[#0E0F0C]"
                style={{ fontFamily: "'Mona Sans', 'Inter', sans-serif" }}
              >
                <BlurText text="Empat tahap dari order masuk hingga kwitansi" delay={40} />
              </h2>
              <p className="mt-3 text-base text-[#454745]">
                Pilih tiap tahap di bawah untuk melihat bagaimana KonveksiHub menangani pesanan di setiap fase.
              </p>
            </div>
          </FadeContent>

          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {WORKFLOW_TABS.map((tab, idx) => (
              <button
                key={tab.short}
                type="button"
                onClick={() => setActiveStage(idx)}
                className={`px-5 py-2.5 rounded-full text-sm font-bold transition-colors cursor-pointer ${
                  activeStage === idx
                    ? "bg-[#0B1F44] text-white"
                    : "bg-white border border-[#E2E5E8] text-[#454745] hover:text-[#0E0F0C]"
                }`}
              >
                {tab.short}
              </button>
            ))}
          </div>

          <div className="bg-white border border-[#E2E5E8] rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
            <div className="lg:col-span-6 space-y-4">
              <span className="block text-xs font-bold uppercase tracking-wider text-[#0066FF]">
                {WORKFLOW_TABS[activeStage].short}
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#0E0F0C] leading-tight">
                {WORKFLOW_TABS[activeStage].title}
              </h3>
              <p className="text-base text-[#454745] leading-relaxed">
                {WORKFLOW_TABS[activeStage].desc}
              </p>
              <div className="pt-2">
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#0066FF] hover:text-[#0066FF]"
                >
                  <span>Coba langsung di Mode Demo</span>
                  <SolarArrowRight className="w-4 h-4" />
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
      <section id="simulasi" className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeContent>
            <div className="max-w-2xl mb-10">
              <h2
                className="text-2xl sm:text-4xl font-black tracking-tight text-[#0E0F0C]"
                style={{ fontFamily: "'Mona Sans', 'Inter', sans-serif" }}
              >
                Simulasi pelunasan order otomatis
              </h2>
              <p className="mt-2 text-base text-[#454745]">
                Klik tombol di kartu bawah untuk melihat perubahan status dan sisa tagihan secara langsung.
              </p>
            </div>
          </FadeContent>

          <AnimatedContent distance={24}>
            <InteractiveOrderSimulation />
          </AnimatedContent>
        </div>
      </section>

      {/* TANYA JAWAB */}
      <section id="tanya-jawab" className="py-16 sm:py-24 bg-[#F5F6F7] border-t border-[#E2E5E8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4">
              <h2
                className="text-2xl sm:text-4xl font-black tracking-tight text-[#0E0F0C]"
                style={{ fontFamily: "'Mona Sans', 'Inter', sans-serif" }}
              >
                Pertanyaan yang sering diajukan
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#454745]">
                Ringkasan cara kerja pencatatan order, pembayaran bertahap, kwitansi, dan mode demo.
              </p>
            </div>

            <div className="lg:col-span-8 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-[#E2E5E8] bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-[#0E0F0C] cursor-pointer hover:bg-[#F5F6F7] transition-colors duration-200"
                  >
                    <span className="text-sm sm:text-base">{item.q}</span>
                    <SolarAltArrowDown
                      className={`w-5 h-5 text-[#454745] shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-5 pb-4 text-sm sm:text-base text-[#454745] leading-relaxed">
                        {item.a}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            </div>
          </div>
        </div>
      </section>

      {/* CTA BANNER (Bright & Clean #EFF6FF, Zero Dark Navy) */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <AnimatedContent distance={28} scale={0.98}>
          <div className="max-w-7xl mx-auto rounded-3xl bg-[#EFF6FF] border border-[#0066FF]/15 text-[#0E0F0C] p-8 sm:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <span className="block text-xs font-bold uppercase tracking-wider text-[#0066FF] mb-2">
              KonveksiHub · Mode Demo
            </span>
            <h2
              className="text-2xl sm:text-4xl font-black tracking-tight leading-tight text-[#0E0F0C]"
              style={{ fontFamily: "'Mona Sans', 'Inter', sans-serif" }}
            >
              Coba langsung alur POS KonveksiHub di browser
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#454745]">
              Input order baru, ubah status produksi, catat cicilan DP, dan cetak kwitansi. Seluruh data demo hanya disimpan di localStorage dan otomatis terhapus saat Anda keluar.
            </p>
          </div>
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#0066FF] text-white hover:bg-[#0052CC] text-sm sm:text-base font-bold shrink-0 transition-colors"
            >
              <span>Buka Demo POS</span>
              <SolarArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </AnimatedContent>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#E2E5E8] bg-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#454745]">
          <div className="flex items-center gap-2 font-bold text-[#0E0F0C]">
            <span>KonveksiHub</span>
            <span className="text-[#E2E5E8]">·</span>
            <span className="font-normal text-[#454745]">
              Portfolio Sistem POS &amp; Manajemen Order Konveksi
            </span>
          </div>
          <div className="flex items-center gap-6 font-semibold">
            <Link href="/demo" className="hover:text-[#0066FF] transition-colors">
              Coba Demo
            </Link>
            <a href="#fitur" className="hover:text-[#0066FF] transition-colors">
              Fitur
            </a>
            <a href="#alur-kerja" className="hover:text-[#0066FF] transition-colors">
              Alur Kerja
            </a>
            <a href="#tanya-jawab" className="hover:text-[#0066FF] transition-colors">
              Tanya Jawab
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

