import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://konveksihub.vercel.app"),
  title: "KonveksiHub - Sistem POS & Manajemen Pesanan Konveksi",
  description: "Sistem manajemen pesanan, produksi, dan pembayaran untuk usaha konveksi",
  openGraph: {
    title: "KonveksiHub - Sistem Manajemen Pesanan & Pembayaran",
    description:
      "Kelola pesanan konveksi, lacak status produksi, dan pantau pembayaran dalam satu dashboard terintegrasi.",
    images: [
      {
        url: "/api/og?mode=light",
        width: 1200,
        height: 630,
        alt: "KonveksiHub - Dashboard POS Konveksi",
      },
    ],
    type: "website",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: "KonveksiHub - Sistem Manajemen Pesanan & Pembayaran",
    description:
      "Kelola pesanan konveksi, lacak status produksi, dan pantau pembayaran dalam satu dashboard terintegrasi.",
    images: ["/api/og?mode=light"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${inter.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Mona+Sans:wght@600;700;800;900&display=swap"
          crossOrigin="anonymous"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = localStorage.getItem('theme');
                  var isDark = stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches);
                  if (isDark) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
