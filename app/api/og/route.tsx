import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { RECEIPT_LOGO_BASE64 } from "@/lib/receipt-assets";

export const runtime = "edge";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("mode") || "light";
  const isDark = mode === "dark";

  // Palette matching the authentic web dashboard
  const colors = isDark
    ? {
        bg: "#0b1329",
        pageBg: "#0f172a",
        cardBg: "#1e293b",
        cardBorder: "#334155",
        textPrimary: "#f8fafc",
        textSecondary: "#94a3b8",
        textMuted: "#64748b",
        headerBg: "#1e293b",
        btnPrimaryBg: "#2563eb",
        btnPrimaryText: "#ffffff",
        cardActiveBorder: "#3b82f6",
        pillActiveBg: "#3b82f6",
        pillActiveText: "#ffffff",
        pillInactiveText: "#94a3b8",
        blueBg: "rgba(37,99,235,0.18)",
        blueText: "#60a5fa",
        blueBorder: "rgba(59,130,246,0.3)",
        amberBg: "rgba(217,119,6,0.18)",
        amberText: "#fbbf24",
        amberBorder: "rgba(245,158,11,0.3)",
        greenBg: "rgba(5,150,105,0.18)",
        greenText: "#34d399",
        greenBorder: "rgba(16,185,129,0.3)",
        rowBg: "rgba(15,23,42,0.6)",
        rowBorder: "#334155",
      }
    : {
        bg: "#f1f5f9",
        pageBg: "#f8fafc",
        cardBg: "#ffffff",
        cardBorder: "#e2e8f0",
        textPrimary: "#0f172a",
        textSecondary: "#64748b",
        textMuted: "#94a3b8",
        headerBg: "#ffffff",
        btnPrimaryBg: "#2563eb",
        btnPrimaryText: "#ffffff",
        cardActiveBorder: "#3b82f6",
        pillActiveBg: "#0f172a",
        pillActiveText: "#ffffff",
        pillInactiveText: "#64748b",
        blueBg: "#eff6ff",
        blueText: "#2563eb",
        blueBorder: "#bfdbfe",
        amberBg: "#fffbeb",
        amberText: "#d97706",
        amberBorder: "#fde68a",
        greenBg: "#ecfdf5",
        greenText: "#059669",
        greenBorder: "#a7f3d0",
        rowBg: "#f8fafc",
        rowBorder: "#f1f5f9",
      };

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          background: colors.bg,
          padding: "28px 36px",
          position: "relative",
          justifyContent: "space-between",
          boxSizing: "border-box",
        }}
      >
        {/* Top Header Card */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: colors.headerBg,
            borderRadius: "16px",
            padding: "14px 24px",
            border: `1.5px solid ${colors.cardBorder}`,
            boxShadow: "0 4px 12px rgba(15, 23, 42, 0.04)",
          }}
        >
          {/* Left: Wayang Logo + Company Info */}
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "14px",
                background: "#ffffff",
                border: "2px solid #825927",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                boxShadow: "0 2px 8px rgba(130, 89, 39, 0.15)",
              }}
            >
              {/* Authentic Wayang Aksara Logo */}
              <img
                src={RECEIPT_LOGO_BASE64}
                width="48"
                height="48"
                style={{ objectFit: "contain" }}
                alt="Logo Aksara"
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div
                style={{
                  fontSize: "24px",
                  fontWeight: 900,
                  color: colors.textPrimary,
                  letterSpacing: "-0.5px",
                  lineHeight: 1.15,
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <span>CV. AKSARA INOVATIF</span>
                <span
                  style={{
                    fontSize: "10px",
                    fontWeight: 700,
                    letterSpacing: "0.5px",
                    background: colors.greenBg,
                    color: colors.greenText,
                    border: `1px solid ${colors.greenBorder}`,
                    padding: "3px 8px",
                    borderRadius: "999px",
                  }}
                >
                  LIVE SYSTEM
                </span>
              </div>
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: 600,
                  color: colors.textSecondary,
                  marginTop: "2px",
                }}
              >
                Sistem Manajemen Pesanan & Kwitansi Konveksi • Rambipuji, Jember
              </div>
            </div>
          </div>

          {/* Right: + Buat Pesanan Baru Button */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: colors.btnPrimaryBg,
              color: colors.btnPrimaryText,
              padding: "10px 18px",
              borderRadius: "10px",
              fontSize: "14px",
              fontWeight: 700,
              boxShadow: "0 4px 12px rgba(37, 99, 235, 0.25)",
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Buat Pesanan Baru</span>
          </div>
        </div>

        {/* Filter Periode Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: colors.cardBg,
            borderRadius: "12px",
            padding: "8px 18px",
            border: `1px solid ${colors.cardBorder}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span
              style={{
                fontSize: "12px",
                fontWeight: 700,
                color: colors.textPrimary,
              }}
            >
              Filter Periode:
            </span>
            <div
              style={{
                background: colors.pillActiveBg,
                color: colors.pillActiveText,
                padding: "4px 12px",
                borderRadius: "8px",
                fontSize: "11px",
                fontWeight: 700,
                marginLeft: "6px",
              }}
            >
              Semua Waktu
            </div>
            <div
              style={{
                color: colors.pillInactiveText,
                padding: "4px 10px",
                fontSize: "11px",
                fontWeight: 600,
              }}
            >
              Hari Ini
            </div>
            <div
              style={{
                color: colors.pillInactiveText,
                padding: "4px 10px",
                fontSize: "11px",
                fontWeight: 600,
              }}
            >
              Bulan Ini
            </div>
            <div
              style={{
                color: colors.pillInactiveText,
                padding: "4px 10px",
                fontSize: "11px",
                fontWeight: 600,
              }}
            >
              Tahun Ini
            </div>
          </div>
          <div
            style={{
              fontSize: "11px",
              color: colors.textMuted,
              fontWeight: 500,
            }}
          >
            Periode yang aktif: <span style={{ fontWeight: 700, color: colors.textPrimary }}>Semua Waktu</span>
          </div>
        </div>

        {/* 4 Dashboard Metric Cards */}
        <div style={{ display: "flex", gap: "12px" }}>
          {/* Card 1: Total Semua Pesanan */}
          <div
            style={{
              flex: 1,
              background: colors.cardBg,
              borderRadius: "14px",
              padding: "14px 16px",
              border: `2px solid ${colors.cardActiveBorder}`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxShadow: "0 2px 8px rgba(37, 99, 235, 0.08)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: colors.textSecondary,
                }}
              >
                Total Semua Pesanan
              </span>
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "8px",
                  background: colors.blueBg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m16.5 9.4-9-5.19M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                  <polyline points="3.29 7 12 12 20.71 7" />
                  <line x1="12" y1="22" x2="12" y2="12" />
                </svg>
              </div>
            </div>
            <div
              style={{
                fontSize: "30px",
                fontWeight: 900,
                color: colors.textPrimary,
                letterSpacing: "-0.5px",
                margin: "4px 0",
              }}
            >
              147
            </div>
            <div
              style={{
                fontSize: "10px",
                fontWeight: 600,
                color: colors.blueText,
              }}
            >
              Klik untuk lihat semua pesanan
            </div>
          </div>

          {/* Card 2: Belum Lunas (Sisa Tagihan) */}
          <div
            style={{
              flex: 1,
              background: colors.cardBg,
              borderRadius: "14px",
              padding: "14px 16px",
              border: `1.5px solid ${colors.cardBorder}`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: colors.textSecondary,
                }}
              >
                Belum Lunas (Sisa)
              </span>
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "8px",
                  background: colors.amberBg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#d97706"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              </div>
            </div>
            <div
              style={{
                fontSize: "24px",
                fontWeight: 900,
                color: colors.amberText,
                letterSpacing: "-0.5px",
                margin: "4px 0",
              }}
            >
              Rp 4.250.000
            </div>
            <div
              style={{
                fontSize: "10px",
                fontWeight: 600,
                color: colors.amberText,
              }}
            >
              5 pesanan belum lunas
            </div>
          </div>

          {/* Card 3: Siap Diambil */}
          <div
            style={{
              flex: 1,
              background: colors.cardBg,
              borderRadius: "14px",
              padding: "14px 16px",
              border: `1.5px solid ${colors.cardBorder}`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: colors.textSecondary,
                }}
              >
                Siap Diambil
              </span>
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "8px",
                  background: colors.greenBg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
            </div>
            <div
              style={{
                fontSize: "30px",
                fontWeight: 900,
                color: colors.greenText,
                letterSpacing: "-0.5px",
                margin: "4px 0",
              }}
            >
              8
            </div>
            <div
              style={{
                fontSize: "10px",
                fontWeight: 600,
                color: colors.greenText,
              }}
            >
              Selesai produksi & siap kirim
            </div>
          </div>

          {/* Card 4: Total Semua Pemasukan */}
          <div
            style={{
              flex: 1,
              background: colors.cardBg,
              borderRadius: "14px",
              padding: "14px 16px",
              border: `1.5px solid ${colors.cardBorder}`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: colors.textSecondary,
                }}
              >
                Total Pemasukan
              </span>
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "8px",
                  background: colors.greenBg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="12" y1="1" x2="12" y2="23" />
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </div>
            </div>
            <div
              style={{
                fontSize: "24px",
                fontWeight: 900,
                color: colors.greenText,
                letterSpacing: "-0.5px",
                margin: "4px 0",
              }}
            >
              Rp 52.800.000
            </div>
            <div
              style={{
                fontSize: "10px",
                fontWeight: 600,
                color: colors.textMuted,
              }}
            >
              Total pembayaran diterima
            </div>
          </div>
        </div>

        {/* Bottom Section: Order Preview Table */}
        <div
          style={{
            background: colors.cardBg,
            borderRadius: "14px",
            padding: "14px 20px",
            border: `1.5px solid ${colors.cardBorder}`,
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "2px",
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
              <span
                style={{
                  fontSize: "13px",
                  fontWeight: 800,
                  color: colors.textPrimary,
                }}
              >
                Semua Pesanan (147)
              </span>
              <span
                style={{
                  fontSize: "11px",
                  color: colors.textMuted,
                }}
              >
                Menampilkan keseluruhan pesanan berjalan & kwitansi pembayaran
              </span>
            </div>
            <div style={{ display: "flex", gap: "6px" }}>
              <span
                style={{
                  fontSize: "10px",
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: "6px",
                  background: colors.blueBg,
                  color: colors.blueText,
                  border: `1px solid ${colors.blueBorder}`,
                }}
              >
                Transfer BCA
              </span>
              <span
                style={{
                  fontSize: "10px",
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: "6px",
                  background: colors.greenBg,
                  color: colors.greenText,
                  border: `1px solid ${colors.greenBorder}`,
                }}
              >
                Kwitansi Cetak
              </span>
            </div>
          </div>

          {/* Sample Order Rows */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: colors.rowBg,
              padding: "8px 14px",
              borderRadius: "10px",
              border: `1px solid ${colors.rowBorder}`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 800,
                  color: "#2563eb",
                  fontFamily: "monospace",
                }}
              >
                ORD-2026-004
              </span>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: colors.textPrimary,
                }}
              >
                SMA Negeri 1 Jember
              </span>
              <span
                style={{
                  fontSize: "11px",
                  color: colors.textSecondary,
                }}
              >
                • Kaos Olahraga & Sablon (120 pcs)
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <span
                style={{
                  fontSize: "10px",
                  fontWeight: 800,
                  padding: "3px 10px",
                  borderRadius: "6px",
                  background: colors.blueBg,
                  color: colors.blueText,
                  border: `1px solid ${colors.blueBorder}`,
                }}
              >
                PRODUKSI
              </span>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 800,
                  color: colors.textPrimary,
                }}
              >
                Rp 14.400.000
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: colors.rowBg,
              padding: "8px 14px",
              borderRadius: "10px",
              border: `1px solid ${colors.rowBorder}`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 800,
                  color: "#2563eb",
                  fontFamily: "monospace",
                }}
              >
                ORD-2026-005
              </span>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: colors.textPrimary,
                }}
              >
                Bank Jatim Cabang
              </span>
              <span
                style={{
                  fontSize: "11px",
                  color: colors.textSecondary,
                }}
              >
                • Kemeja Drill Bordir Komputer (50 pcs)
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <span
                style={{
                  fontSize: "10px",
                  fontWeight: 800,
                  padding: "3px 10px",
                  borderRadius: "6px",
                  background: colors.greenBg,
                  color: colors.greenText,
                  border: `1px solid ${colors.greenBorder}`,
                }}
              >
                SIAP DIAMBIL
              </span>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 800,
                  color: colors.greenText,
                }}
              >
                Rp 11.250.000 (LUNAS)
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Accent Brand Strip */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "6px",
            background:
              "linear-gradient(90deg, #0c2136 0%, #2563eb 30%, #10b981 65%, #c59b27 100%)",
          }}
        />
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
