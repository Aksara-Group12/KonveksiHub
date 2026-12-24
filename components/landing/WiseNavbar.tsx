"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  SolarArrowRight,
  SolarBox,
  SolarCard,
  SolarCheckCircle,
  SolarDocumentText,
  SolarGraphUp,
  SolarLayers,
  SolarPrinter,
} from "./SolarIcons";

type MenuKey = "fitur" | "alur" | "simulasi";

interface MenuItemConfig {
  key: MenuKey;
  label: string;
  href: string;
  cardTitle: string;
  cardDesc: string;
  cardCta: string;
  cardHref: string;
  columns: Array<{
    heading: string;
    links: Array<{
      label: string;
      href: string;
      icon: React.ReactNode;
      isRoute?: boolean;
    }>;
  }>;
}

const MENU_ITEMS: MenuItemConfig[] = [
  {
    key: "fitur",
    label: "Fitur",
    href: "#fitur",
    cardTitle: "KONVEKSIHUB POS",
    cardDesc:
      "Sistem manajemen pesanan, produksi, dan pembayaran bertahap untuk usaha konveksi custom.",
    cardCta: "Jelajahi",
    cardHref: "#fitur",
    columns: [
      {
        heading: "Modul Utama",
        links: [
          {
            label: "Pesanan Multi-Item & Ongkir",
            href: "#fitur",
            icon: <SolarLayers className="w-4 h-4 text-[#0066FF]" />,
          },
          {
            label: "4 Tahap Status Produksi",
            href: "#fitur",
            icon: <SolarBox className="w-4 h-4 text-[#0066FF]" />,
          },
          {
            label: "DP, Cicilan & Sisa Tagihan",
            href: "#fitur",
            icon: <SolarCard className="w-4 h-4 text-[#0066FF]" />,
          },
        ],
      },
      {
        heading: "Dokumen & Laporan",
        links: [
          {
            label: "Kwitansi Terbilang & Ekspor PNG",
            href: "#fitur",
            icon: <SolarPrinter className="w-4 h-4 text-[#0066FF]" />,
          },
          {
            label: "Analitik Omset & Filter Tanggal",
            href: "#fitur",
            icon: <SolarGraphUp className="w-4 h-4 text-[#0066FF]" />,
          },
        ],
      },
    ],
  },
  {
    key: "alur",
    label: "Alur Kerja",
    href: "#alur-kerja",
    cardTitle: "ALUR PRODUKSI",
    cardDesc:
      "Empat tahap terstruktur dari pencatatan order masuk hingga kwitansi resmi siap cetak.",
    cardCta: "Lihat Alur",
    cardHref: "#alur-kerja",
    columns: [
      {
        heading: "Pencatatan & Produksi",
        links: [
          {
            label: "1. Catat Order & DP Awal",
            href: "#alur-kerja",
            icon: <SolarLayers className="w-4 h-4 text-[#0066FF]" />,
          },
          {
            label: "2. Pantau Proses Produksi",
            href: "#alur-kerja",
            icon: <SolarBox className="w-4 h-4 text-[#0066FF]" />,
          },
        ],
      },
      {
        heading: "Pembayaran & Cetak",
        links: [
          {
            label: "3. Terima Cicilan & Pelunasan",
            href: "#alur-kerja",
            icon: <SolarCard className="w-4 h-4 text-[#0066FF]" />,
          },
          {
            label: "4. Cetak Kwitansi & Simpan PNG",
            href: "#alur-kerja",
            icon: <SolarPrinter className="w-4 h-4 text-[#0066FF]" />,
          },
        ],
      },
    ],
  },
  {
    key: "simulasi",
    label: "Simulasi",
    href: "#simulasi",
    cardTitle: "MODE DEMO",
    cardDesc:
      "Coba langsung input order, cicilan DP, dan kwitansi di browser tanpa menyentuh database.",
    cardCta: "Buka Demo",
    cardHref: "/demo",
    columns: [
      {
        heading: "Simulasi Interaktif",
        links: [
          {
            label: "Kalkulator Order & DP",
            href: "#kalkulator",
            icon: <SolarDocumentText className="w-4 h-4 text-[#0066FF]" />,
          },
          {
            label: "Simulasi Pelunasan Order",
            href: "#simulasi",
            icon: <SolarCheckCircle className="w-4 h-4 text-[#0066FF]" />,
          },
        ],
      },
      {
        heading: "Akses Langsung",
        links: [
          {
            label: "Buka Dashboard Demo",
            href: "/demo",
            icon: <SolarArrowRight className="w-4 h-4 text-[#0066FF]" />,
            isRoute: true,
          },
        ],
      },
    ],
  },
];

export default function WiseNavbar() {
  const [activeMenu, setActiveMenu] = useState<MenuKey | null>(null);

  const currentConfig = MENU_ITEMS.find((m) => m.key === activeMenu) || null;

  return (
    <div
      className="sticky top-0 z-50"
      onMouseLeave={() => setActiveMenu(null)}
    >
      {/* Top Navbar */}
      <header className="relative z-50 bg-white/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex-1 flex items-center justify-start">
            <Link href="/" className="inline-flex items-center gap-2 shrink-0">
              <img
                src="/logo.png"
                alt="Logo KonveksiHub"
                width={26}
                height={26}
                className="w-6 h-6 object-contain rounded"
              />
              <span
                className="font-black text-xl tracking-tight text-[#0E0F0C]"
                style={{ fontFamily: "'Mona Sans', 'Inter', sans-serif" }}
              >
                KonveksiHub
              </span>
            </Link>
          </div>

          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center justify-center gap-2 text-sm text-[#0E0F0C] shrink-0"
          >
            {MENU_ITEMS.map((item) => {
              const isActive = activeMenu === item.key;
              return (
                <a
                  key={item.key}
                  href={item.href}
                  onMouseEnter={() => setActiveMenu(item.key)}
                  onFocus={() => setActiveMenu(item.key)}
                  onClick={() => setActiveMenu(null)}
                  className={`px-3.5 py-1.5 rounded-full transition-all duration-200 ease-out ${
                    isActive
                      ? "bg-[#EFF6FF] text-[#0066FF] font-bold"
                      : "bg-transparent text-[#0E0F0C] font-medium hover:font-bold hover:bg-[#F5F6F7]"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex-1 flex items-center justify-end gap-5 shrink-0">
            <a
              href="#tanya-jawab"
              onMouseEnter={() => setActiveMenu(null)}
              className="hidden sm:inline-block text-sm font-medium hover:font-bold text-[#0E0F0C] hover:text-[#0066FF] transition-all duration-200"
            >
              Bantuan
            </a>
            <Link
              href="/demo"
              onMouseEnter={() => setActiveMenu(null)}
              className="px-5 py-2 rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-bold transition-colors duration-200"
            >
              Coba Demo
            </Link>
          </div>
        </div>
      </header>

      {/* Smooth Wise-style Mega Dropdown */}
      <div
        className={`hidden md:block absolute left-0 right-0 top-20 z-40 transition-all duration-200 ease-out ${
          currentConfig
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-2 pointer-events-none"
        }`}
      >
        <div className="bg-white border-t border-b border-[#E2E5E8] shadow-xl shadow-slate-900/5">
          {currentConfig && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-12 gap-8">
              {/* Left Featured Card */}
              <div className="col-span-4">
                <div className="rounded-2xl border border-[#E2E5E8] bg-white p-6 h-full flex flex-col justify-between">
                  <div>
                    <h3
                      className="text-2xl font-black uppercase tracking-tight text-[#0E0F0C]"
                      style={{ fontFamily: "'Mona Sans', 'Inter', sans-serif" }}
                    >
                      {currentConfig.cardTitle}
                    </h3>
                    <p className="mt-2.5 text-sm text-[#454745] leading-relaxed">
                      {currentConfig.cardDesc}
                    </p>
                  </div>

                  <div className="mt-6">
                    {currentConfig.cardHref.startsWith("/") ? (
                      <Link
                        href={currentConfig.cardHref}
                        onClick={() => setActiveMenu(null)}
                        className="inline-flex items-center gap-2 text-sm font-bold text-[#0E0F0C] hover:text-[#0066FF] transition-colors"
                      >
                        <span>{currentConfig.cardCta}</span>
                        <SolarArrowRight className="w-4 h-4" />
                      </Link>
                    ) : (
                      <a
                        href={currentConfig.cardHref}
                        onClick={() => setActiveMenu(null)}
                        className="inline-flex items-center gap-2 text-sm font-bold text-[#0E0F0C] hover:text-[#0066FF] transition-colors"
                      >
                        <span>{currentConfig.cardCta}</span>
                        <SolarArrowRight className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Link Columns */}
              <div className="col-span-8 grid grid-cols-2 gap-8 pt-1">
                {currentConfig.columns.map((col) => (
                  <div key={col.heading}>
                    <div className="text-xs font-medium text-[#454745] pb-2.5 mb-3 border-b border-[#E2E5E8]">
                      {col.heading}
                    </div>
                    <ul className="space-y-3">
                      {col.links.map((lnk) => (
                        <li key={lnk.label}>
                          {lnk.isRoute ? (
                            <Link
                              href={lnk.href}
                              onClick={() => setActiveMenu(null)}
                              className="group inline-flex items-center gap-3 text-sm font-bold text-[#0E0F0C] hover:text-[#0066FF] transition-colors"
                            >
                              <span className="w-8 h-8 rounded-full bg-[#EFF6FF] flex items-center justify-center shrink-0 group-hover:bg-[#0066FF]/15 transition-colors">
                                {lnk.icon}
                              </span>
                              <span>{lnk.label}</span>
                            </Link>
                          ) : (
                            <a
                              href={lnk.href}
                              onClick={() => setActiveMenu(null)}
                              className="group inline-flex items-center gap-3 text-sm font-bold text-[#0E0F0C] hover:text-[#0066FF] transition-colors"
                            >
                              <span className="w-8 h-8 rounded-full bg-[#EFF6FF] flex items-center justify-center shrink-0 group-hover:bg-[#0066FF]/15 transition-colors">
                                {lnk.icon}
                              </span>
                              <span>{lnk.label}</span>
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Subtle backdrop blur when dropdown is open */}
      {currentConfig && (
        <div
          aria-hidden="true"
          onClick={() => setActiveMenu(null)}
          className="hidden md:block fixed inset-0 top-20 z-30 bg-slate-900/15 backdrop-blur-[2px] transition-opacity duration-200"
        />
      )}
    </div>
  );
}
