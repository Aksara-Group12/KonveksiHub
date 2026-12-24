"use client";
import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import {
  Printer,
  Download,
  Copy,
  Check,
  Loader2,
  CreditCard,
  UserCheck,
  PenTool,
  Share2,
  Smartphone,
  Maximize2,
  Minimize2,
  X,
  Eye,
} from "lucide-react";
import { toPng, toBlob } from "html-to-image";
import { getDemoOrderById } from "@/lib/demo-storage";
import { numberToWords } from "@/lib/number-to-words";
import {
  RECEIPT_LOGO_BASE64,
  RECEIPT_STEMPEL_BASE64,
  RECEIPT_TTD_BASE64,
  RECEIPT_TTD_AHMAD_BASE64,
} from "@/lib/receipt-assets";
import {
  COMPANY_INFO,
  CUSTOM_PAYMENT_METHOD_ID,
  PAYMENT_METHOD_PRESETS,
  RECEIVER_PRESETS,
  SIGNATURE_OPTIONS,
  SignatureType,
  findMatchingPaymentPresetId,
  findMatchingReceiverPresetId,
  formatPaymentMethodDisplay,
} from "@/lib/company-config";

interface ReceiptData {
  id: string;
  orderId?: string;
  documentType?: "KWITANSI" | "NOTA" | string;
  company: {
    name: string;
    address: string;
    phone: string;
  };
  receiptNumber: string;
  date: string;
  customer: {
    name: string;
  };
  amount: number;
  amountInWords: string;
  paymentFor: string;
  quantity: number;
  unit: string;
  pricePerUnit?: number;
  shippingFee?: number;
  shippingFeeDescription?: string | null;
  totalPrice?: number;
  totalPaid?: number;
  remainingAmount?: number;
  paymentType?: "DP" | "CICILAN" | "PELUNASAN" | "UNPAID" | string;
  items?: Array<{
    id: string;
    description: string;
    quantity: number;
    unit: string;
    pricePerUnit: number;
    subtotal: number;
  }>;
  paymentMethod: string;
  accountNumber?: string;
  accountName?: string;
  bankName?: string;
  receivedBy: string;
  signatureType?: SignatureType;
  signatureData?: string | null;
}

export default function ReceiptPage() {
  const params = useParams();
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [selectedMethodId, setSelectedMethodId] = useState<string>(PAYMENT_METHOD_PRESETS[0]?.id || CUSTOM_PAYMENT_METHOD_ID);
  const [customMethodText, setCustomMethodText] = useState("");
  const [isSavingMethod, setIsSavingMethod] = useState(false);
  const [methodSavedFeedback, setMethodSavedFeedback] = useState(false);
  const [selectedReceiverId, setSelectedReceiverId] = useState<string>(RECEIVER_PRESETS[0].id);
  const [isSavingReceiver, setIsSavingReceiver] = useState(false);
  const [receiverSavedFeedback, setReceiverSavedFeedback] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isFitScreen, setIsFitScreen] = useState(false);
  const [scaleFactor, setScaleFactor] = useState(1);
  const receiptRef = useRef<HTMLDivElement>(null);

  // Hitung skala otomatis agar di layar HP pas tidak perlu scroll horizontal jika fitur Muat Layar aktif
  useEffect(() => {
    const updateScale = () => {
      if (typeof window !== "undefined") {
        const screenW = window.innerWidth - 32;
        if (screenW < 860) {
          setScaleFactor(Math.max(0.35, Math.min(1, screenW / 860)));
        } else {
          setScaleFactor(1);
        }
      }
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  useEffect(() => {
    fetchReceipt();
  }, [params.id]);

  const fetchReceipt = async () => {
    const idStr = String(params.id || "");
    if (idStr.startsWith("demo-ord-")) {
      const demoOrder = getDemoOrderById(idStr);
      if (demoOrder) {
        const urlParams =
          typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
        const requestedDoc = urlParams?.get("doc");
        const requestedPaymentId = urlParams?.get("paymentId");

        const isNota = requestedDoc === "nota" || demoOrder.payments.length === 0;
        const targetPayment = isNota
          ? undefined
          : requestedPaymentId
          ? demoOrder.payments.find((p) => p.id === requestedPaymentId) ||
            demoOrder.payments[demoOrder.payments.length - 1]
          : demoOrder.payments[demoOrder.payments.length - 1];

        let paidUpToTarget = demoOrder.paidAmount;
        if (targetPayment) {
          paidUpToTarget = 0;
          for (const p of demoOrder.payments) {
            paidUpToTarget += p.amount;
            if (p.id === targetPayment.id) break;
          }
        }
        const remainingUpToTarget = isNota
          ? demoOrder.remainingAmount
          : Math.max(0, demoOrder.totalPrice - paidUpToTarget);
        const amountToShow = targetPayment ? targetPayment.amount : demoOrder.totalPrice;

        const data: ReceiptData = {
          id: targetPayment ? targetPayment.id : demoOrder.id,
          orderId: demoOrder.id,
          documentType: targetPayment ? "KWITANSI" : "NOTA",
          company: {
            name: COMPANY_INFO.name,
            address: COMPANY_INFO.address,
            phone: COMPANY_INFO.phone,
          },
          receiptNumber: targetPayment ? targetPayment.receiptNumber : demoOrder.orderNumber,
          date: targetPayment ? targetPayment.paymentDate : demoOrder.orderDate,
          customer: {
            name: demoOrder.customer.name,
          },
          amount: amountToShow,
          amountInWords: numberToWords(amountToShow),
          paymentFor: demoOrder.description,
          quantity: demoOrder.quantity,
          unit: demoOrder.unit,
          pricePerUnit: demoOrder.items[0]?.pricePerUnit,
          shippingFee: demoOrder.shippingFee,
          shippingFeeDescription: demoOrder.shippingFeeDescription,
          totalPrice: demoOrder.totalPrice,
          totalPaid: paidUpToTarget,
          remainingAmount: remainingUpToTarget,
          paymentType: targetPayment
            ? targetPayment.paymentType
            : demoOrder.paidAmount === 0
            ? "UNPAID"
            : demoOrder.remainingAmount === 0
            ? "PELUNASAN"
            : "DP",
          items: demoOrder.items,
          paymentMethod: targetPayment ? targetPayment.paymentMethod : "Transfer BCA",
          accountNumber: "8800123456",
          accountName: "A.N KonveksiHub Studio",
          bankName: "BCA",
          receivedBy: COMPANY_INFO.defaultReceiverName,
          signatureType: "DEFAULT",
        };
        setReceipt(data);
        const matchedId = findMatchingPaymentPresetId(data);
        setSelectedMethodId(matchedId);
        setCustomMethodText(matchedId === CUSTOM_PAYMENT_METHOD_ID ? formatPaymentMethodDisplay(data) : "");
        const matchedReceiverId = findMatchingReceiverPresetId(data.receivedBy);
        setSelectedReceiverId(matchedReceiverId);
      }
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`/api/receipts/${params.id}`);
      if (res.ok) {
        const data: ReceiptData = await res.json();
        setReceipt(data);
        const matchedId = findMatchingPaymentPresetId(data);
        setSelectedMethodId(matchedId);
        setCustomMethodText(matchedId === CUSTOM_PAYMENT_METHOD_ID ? formatPaymentMethodDisplay(data) : "");
        const matchedReceiverId = findMatchingReceiverPresetId(data.receivedBy);
        setSelectedReceiverId(matchedReceiverId);
      }
    } catch (error) {
      console.error("Error fetching receipt:", error);
    } finally {
      setLoading(false);
    }
  };

  const persistReceiverOrSignature = async (payload: {
    receivedBy?: string;
    signatureType?: SignatureType;
  }) => {
    if (!receipt) return;
    setIsSavingReceiver(true);
    setReceiverSavedFeedback(false);

    // Jika sedang melihat Nota Pesanan atau Mode Demo (localStorage)
    if (receipt.documentType === "NOTA" || String(params.id || "").startsWith("demo-ord-")) {
      setReceipt((prev) =>
        prev
          ? {
              ...prev,
              ...(payload.receivedBy !== undefined ? { receivedBy: payload.receivedBy } : {}),
              ...(payload.signatureType !== undefined ? { signatureType: payload.signatureType } : {}),
            }
          : prev
      );
      setReceiverSavedFeedback(true);
      setTimeout(() => setReceiverSavedFeedback(false), 2000);
      setIsSavingReceiver(false);
      return;
    }

    try {
      const targetPaymentId = receipt.documentType === "KWITANSI" ? receipt.id : params.id;
      const res = await fetch(`/api/payments/${targetPaymentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setReceipt((prev) =>
          prev
            ? {
                ...prev,
                ...(payload.receivedBy !== undefined ? { receivedBy: payload.receivedBy } : {}),
                ...(payload.signatureType !== undefined ? { signatureType: payload.signatureType } : {}),
              }
            : prev
        );
        setReceiverSavedFeedback(true);
        setTimeout(() => setReceiverSavedFeedback(false), 2000);
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Gagal menyimpan penerima / TTD");
      }
    } catch (error) {
      console.error("Error updating receiver/signature:", error);
      alert("Terjadi kesalahan saat menyimpan penerima / TTD");
    } finally {
      setIsSavingReceiver(false);
    }
  };

  const handleReceiverPresetChange = async (nextId: string) => {
    setSelectedReceiverId(nextId);
    const preset = RECEIVER_PRESETS.find((p) => p.id === nextId);
    if (!preset) return;
    await persistReceiverOrSignature({
      receivedBy: preset.name,
      signatureType: preset.defaultSignatureType,
    });
  };

  const handleSignatureTypeChange = async (nextType: SignatureType) => {
    await persistReceiverOrSignature({
      signatureType: nextType,
    });
  };

  const persistPaymentMethod = async (payload: {
    paymentMethod: string;
    accountNumber: string | null;
    accountName: string | null;
    bankName: string | null;
  }) => {
    if (!receipt) return;
    setIsSavingMethod(true);
    setMethodSavedFeedback(false);

    // Jika sedang melihat Nota Pesanan atau Mode Demo (localStorage)
    if (receipt.documentType === "NOTA" || String(params.id || "").startsWith("demo-ord-")) {
      setReceipt((prev) =>
        prev
          ? {
              ...prev,
              paymentMethod: payload.paymentMethod,
              accountNumber: payload.accountNumber ?? undefined,
              accountName: payload.accountName ?? undefined,
              bankName: payload.bankName ?? undefined,
            }
          : prev
      );
      setMethodSavedFeedback(true);
      setTimeout(() => setMethodSavedFeedback(false), 2000);
      setIsSavingMethod(false);
      return;
    }

    try {
      const targetPaymentId = receipt.documentType === "KWITANSI" ? receipt.id : params.id;
      const res = await fetch(`/api/payments/${targetPaymentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        alert("Gagal menyimpan metode pembayaran");
        return;
      }
      setReceipt((prev) =>
        prev
          ? {
              ...prev,
              paymentMethod: payload.paymentMethod,
              accountNumber: payload.accountNumber ?? undefined,
              accountName: payload.accountName ?? undefined,
              bankName: payload.bankName ?? undefined,
            }
          : prev
      );
      setMethodSavedFeedback(true);
      setTimeout(() => setMethodSavedFeedback(false), 2000);
    } catch (error) {
      console.error("Error updating payment method:", error);
      alert("Terjadi kesalahan saat menyimpan metode pembayaran");
    } finally {
      setIsSavingMethod(false);
    }
  };

  const handlePaymentPresetChange = async (nextId: string) => {
    setSelectedMethodId(nextId);
    if (nextId === CUSTOM_PAYMENT_METHOD_ID) {
      if (!customMethodText && receipt) {
        setCustomMethodText(formatPaymentMethodDisplay(receipt));
      }
      return;
    }

    const preset = PAYMENT_METHOD_PRESETS.find((p) => p.id === nextId);
    if (!preset) return;

    await persistPaymentMethod({
      paymentMethod: preset.paymentMethod,
      accountNumber: preset.accountNumber,
      accountName: preset.accountName,
      bankName: preset.bankName,
    });
  };

  const handleSaveCustomMethod = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customMethodText.trim();
    if (!cleaned) {
      alert("Metode pembayaran tidak boleh kosong");
      return;
    }
    await persistPaymentMethod({
      paymentMethod: cleaned,
      accountNumber: null,
      accountName: null,
      bankName: null,
    });
  };

  // Generator gambar kwitansi dengan proteksi khusus WebKit Safari / iPhone
  const generateReceiptImage = async (): Promise<{ dataUrl: string; blob: Blob | null; filename: string } | null> => {
    if (!receiptRef.current) return null;
    const node = receiptRef.current;

    // 1. Pastikan font browser sudah selesai dimuat agar tidak terjadi layout shift / font scrambling
    if (typeof document !== "undefined" && document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch (e) {
        // ignore
      }
    }

    // 2. Cari container scroll horizontal di HP dan simpan scrollLeft, lalu sementara set ke 0
    // Ini PENTING: di iPhone Safari jika user scroll kwitansi ke kanan, canvas WebKit akan ikut terpotong!
    const scrollContainer = node.closest(".receipt-scroll-wrapper") as HTMLElement | null;
    const originalScrollLeft = scrollContainer ? scrollContainer.scrollLeft : 0;
    if (scrollContainer) {
      scrollContainer.scrollLeft = 0;
    }

    // 3. Ukur tinggi aktual node agar tidak terpotong (jangan hardcode 448!)
    const width = 860;
    const height = Math.max(node.offsetHeight, node.scrollHeight, 472);

    const captureOptions = {
      cacheBust: true,
      skipFonts: true,
      fontEmbedCSS: "",
      width: width,
      height: height,
      canvasWidth: width * 2,
      canvasHeight: height * 2,
      pixelRatio: 2, // Resolusi tinggi tajam untuk WA
      backgroundColor: "#ffffff",
      style: {
        margin: "0",
        transform: "none",
        position: "static",
        left: "0",
        top: "0",
        width: `${width}px`,
        height: `${height}px`,
      },
    };

    try {
      // Warm-up pass untuk WebKit Safari (menghindari canvas kosong pada render pertama di iOS)
      try {
        await toPng(node, captureOptions);
      } catch (_) {}

      const dataUrl = await toPng(node, captureOptions);
      const blob = await toBlob(node, captureOptions);

      const customerSlug = (receipt?.customer?.name || "Customer")
        .trim()
        .replace(/[^a-zA-Z0-9]/g, "_");
      const filename = `${receipt?.documentType === "NOTA" ? "Nota" : "Kwitansi"}-${receipt?.receiptNumber || "Aksara"}-${customerSlug}.png`;

      return { dataUrl, blob, filename };
    } finally {
      // Kembalikan posisi scroll pengguna
      if (scrollContainer) {
        scrollContainer.scrollLeft = originalScrollLeft;
      }
    }
  };

  // Download Kwitansi sebagai file gambar .PNG beresolusi tinggi (Solusi komprehensif iPhone + Android + PC)
  const handleDownloadPng = async () => {
    try {
      setIsDownloading(true);
      const result = await generateReceiptImage();
      if (!result) return;
      const { dataUrl, blob, filename } = result;

      // Cek apakah perangkat iPhone / iPad / Android mobile
      const isMobile =
        typeof navigator !== "undefined" &&
        (/iPad|iPhone|iPod|Android/.test(navigator.userAgent) ||
          (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));

      // 1. Khusus iPhone / Mobile: Coba buka Web Share API dengan File (Paling disukai user iPhone)
      if (blob && typeof navigator !== "undefined" && navigator.canShare && typeof File !== "undefined") {
        try {
          const file = new File([blob], filename, { type: "image/png" });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              files: [file],
              title: filename,
              text: `${receipt?.documentType === "NOTA" ? "Nota Tagihan" : "Kwitansi Pembayaran"} #${receipt?.receiptNumber} - ${receipt?.company?.name}`,
            });
            return; // Berhasil! Pengguna bisa langsung tap "Simpan Gambar" ke Foto atau kirim ke WhatsApp!
          }
        } catch (shareErr: any) {
          if (shareErr.name === "AbortError") {
            return; // Pengguna membatalkan dialog share
          }
          console.warn("navigator.share tidak berhasil, beralih ke download/preview", shareErr);
        }
      }

      // 2. Pada Desktop / browser yang mendukung programmatic download:
      if (!isMobile) {
        const link = document.createElement("a");
        link.download = filename;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        // 3. Pada iPhone jika download otomatis diblokir Safari: Buka Modal Preview agar user bisa Long-Press "Simpan Gambar"
        setPreviewImage(dataUrl);
      }
    } catch (error) {
      console.error("Gagal mendownload gambar kwitansi:", error);
      alert("Gagal memproses gambar kwitansi. Silakan coba lagi.");
    } finally {
      setIsDownloading(false);
    }
  };

  // Salin langsung ke Clipboard agar admin bisa langsung tekan Ctrl+V di WhatsApp Web
  const handleCopyImage = async () => {
    try {
      const result = await generateReceiptImage();
      if (!result) return;
      const { blob, dataUrl } = result;

      if (blob && navigator.clipboard && typeof window.ClipboardItem !== "undefined") {
        await navigator.clipboard.write([
          new window.ClipboardItem({ "image/png": blob }),
        ]);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2500);
      } else {
        // Fallback untuk browser yang tidak mengizinkan copy image: buka preview modal
        setPreviewImage(dataUrl);
      }
    } catch (error) {
      console.error("Gagal menyalin gambar:", error);
      handleDownloadPng();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600 dark:text-slate-400 font-medium">Memuat kwitansi...</p>
        </div>
      </div>
    );
  }

  if (!receipt) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-md text-center border border-slate-200 dark:border-slate-800">
          <p className="text-red-600 dark:text-red-400 font-semibold mb-4">Kwitansi tidak ditemukan</p>
          <button
            onClick={() => window.close()}
            className="px-4 py-2 bg-slate-800 dark:bg-slate-700 text-white rounded-lg text-sm font-medium hover:bg-slate-900 dark:hover:bg-slate-600 cursor-pointer"
          >
            Tutup Jendela
          </button>
        </div>
      </div>
    );
  }

  const formattedDate = new Date(receipt.date).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Susun deskripsi metode pembayaran yang rapi (rekening tujuan tetap format rekening CV Aksara Inovatif)
  const defaultCvBankFormat = `Transfer ${COMPANY_INFO.banks[0].name} - ${COMPANY_INFO.banks[0].accountNumber} ${COMPANY_INFO.banks[0].accountName}`;
  const displayPaymentMethod =
    receipt.documentType === "NOTA" && (!receipt.accountNumber || receipt.paymentMethod === "Tunai")
      ? defaultCvBankFormat
      : formatPaymentMethodDisplay(receipt);

  const isMultiItem = Boolean(receipt.items && receipt.items.length > 1);
  const hasShippingFee = Boolean(receipt.shippingFee && Number(receipt.shippingFee) > 0);
  const previousPaid =
    receipt.documentType === "NOTA"
      ? Number(receipt.totalPaid || 0)
      : Math.max(0, Number(receipt.totalPaid || 0) - Number(receipt.amount || 0));
  const hasPreviousPaid = previousPaid > 0;
  const itemCount = (receipt.items?.length || 1) + (hasShippingFee ? 1 : 0);
  const rowPadding = itemCount >= 5 ? "1px 0" : itemCount >= 3 ? "2px 0" : "3px 0";
  const tableFontSize = itemCount >= 5 ? "11px" : itemCount >= 4 ? "11.5px" : itemCount >= 3 ? "12px" : "12.5px";

  return (
    <div className="receipt-page-wrapper min-h-screen bg-slate-200 dark:bg-slate-950 py-8 px-4 flex flex-col items-center justify-center">
      {/* Print Styles */}
      <style jsx global>{`
        @page {
          size: A5 landscape;
          margin: 0;
        }

        @media print {
          html,
          body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .no-print {
            display: none !important;
          }

          .receipt-page-wrapper {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            min-height: auto !important;
            display: block !important;
          }

          .receipt-container {
            margin: 0 auto !important;
            box-shadow: none !important;
            width: 210mm !important;
            height: 118mm !important;
            max-height: 148mm !important;
            page-break-after: avoid !important;
            page-break-inside: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {/* Screen Toolbar - Responsif di Layar HP & Desktop */}
      <div className="no-print w-full max-w-[860px] mb-4 bg-white border border-slate-300 rounded-xl px-4 sm:px-5 py-3 flex flex-col gap-3 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="font-bold text-slate-900 text-sm">
              {receipt.documentType === "NOTA"
                ? `Nota Pesanan #${receipt.receiptNumber}`
                : `Kwitansi #${receipt.receiptNumber}`}
            </span>
            <span className="text-xs text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full font-semibold">
              {receipt.documentType === "NOTA"
                ? "Nota Pesanan Resmi"
                : "Format Resmi KonveksiHub"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Tombol Bagikan / Download PNG (Solusi iPhone + WA) */}
            <button
              onClick={handleDownloadPng}
              disabled={isDownloading}
              title="Download gambar PNG atau bagikan langsung ke WhatsApp"
              className="px-3.5 sm:px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:bg-emerald-400 text-white rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              {isDownloading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memproses...</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 shrink-0 sm:hidden" />
                  <Download className="w-4 h-4 shrink-0 hidden sm:inline" />
                  <span>Download / Share PNG</span>
                </>
              )}
            </button>

            {/* Tombol Lihat Pratinjau Gambar (Sangat membantu pengguna iPhone) */}
            <button
              onClick={async () => {
                const res = await generateReceiptImage();
                if (res?.dataUrl) setPreviewImage(res.dataUrl);
              }}
              title="Buka pratinjau gambar untuk disimpan ke Galeri HP"
              className="px-2.5 sm:px-3 py-2 border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-4 h-4 text-slate-500" />
              <span>Pratinjau</span>
            </button>

            {/* Tombol Salin Gambar (Bisa langsung Ctrl+V di WhatsApp Web) */}
            <button
              onClick={handleCopyImage}
              title="Salin gambar kwitansi ke clipboard (langsung Ctrl+V di WhatsApp)"
              className="px-2.5 sm:px-3 py-2 border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              {isCopied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700 font-semibold">Tersalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Salin</span>
                </>
              )}
            </button>

            {/* Toggle Muat Layar (Scale to Screen Width di HP agar tidak perlu geser-geser) */}
            <button
              onClick={() => setIsFitScreen(!isFitScreen)}
              title={isFitScreen ? "Kembali ke ukuran 100%" : "Kecilkan agar muat di layar HP tanpa geser"}
              className={`px-2.5 sm:px-3 py-2 border rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
                isFitScreen
                  ? "bg-blue-50 border-blue-300 text-blue-700 font-semibold"
                  : "border-slate-300 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {isFitScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              <span>{isFitScreen ? "100%" : "Muat Layar"}</span>
            </button>

            {/* Tombol Cetak / PDF */}
            <button
              onClick={() => window.print()}
              title="Cetak kwitansi ke printer atau simpan sebagai PDF"
              className="px-2.5 sm:px-3 py-2 border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Cetak</span>
            </button>

            <button
              onClick={() => window.close()}
              className="px-2.5 sm:px-3 py-2 border border-slate-300 text-slate-600 hover:bg-slate-50 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>

        {/* Payment Method Switcher */}
        <div className="pt-2.5 border-t border-slate-200 flex flex-wrap items-center gap-2.5">
          <label
            htmlFor="receipt-payment-method"
            className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 shrink-0"
          >
            <CreditCard className="w-4 h-4 text-slate-500" />
            <span>Metode Pembayaran:</span>
          </label>
          <select
            id="receipt-payment-method"
            value={selectedMethodId}
            disabled={isSavingMethod}
            onChange={(e) => handlePaymentPresetChange(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs md:text-sm text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[260px] flex-1 sm:flex-initial"
          >
            {PAYMENT_METHOD_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
            <option value={CUSTOM_PAYMENT_METHOD_ID}>
              Lainnya (Ubah Manual)...
            </option>
          </select>

          {selectedMethodId === CUSTOM_PAYMENT_METHOD_ID && (
            <form onSubmit={handleSaveCustomMethod} className="flex items-center gap-2 flex-1 min-w-[240px]">
              <input
                type="text"
                value={customMethodText}
                onChange={(e) => setCustomMethodText(e.target.value)}
                placeholder="Ketik metode pembayaran..."
                className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-xs md:text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                type="submit"
                disabled={isSavingMethod}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-xs font-semibold transition-colors shrink-0"
              >
                {isSavingMethod ? "Menyimpan..." : "Simpan"}
              </button>
            </form>
          )}

          {isSavingMethod && selectedMethodId !== CUSTOM_PAYMENT_METHOD_ID && (
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Menyimpan...
            </span>
          )}
          {methodSavedFeedback && !isSavingMethod && (
            <span className="text-xs text-emerald-700 font-medium flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              Tersimpan
            </span>
          )}
        </div>

        {/* Receiver & Signature Switcher */}
        <div className="pt-2.5 border-t border-slate-200 flex flex-wrap items-center gap-2.5">
          <label
            htmlFor="receipt-receiver"
            className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 shrink-0"
          >
            <UserCheck className="w-4 h-4 text-slate-500" />
            <span>Penerima:</span>
          </label>
          <select
            id="receipt-receiver"
            value={selectedReceiverId}
            disabled={isSavingReceiver}
            onChange={(e) => handleReceiverPresetChange(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs md:text-sm text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {RECEIVER_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>

          <label
            htmlFor="receipt-signature"
            className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 shrink-0 sm:ml-2"
          >
            <PenTool className="w-4 h-4 text-slate-500" />
            <span>TTD:</span>
          </label>
          <select
            id="receipt-signature"
            value={receipt.signatureType || "DEFAULT"}
            disabled={isSavingReceiver}
            onChange={(e) => handleSignatureTypeChange(e.target.value as SignatureType)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs md:text-sm text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {SIGNATURE_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>

          {isSavingReceiver && (
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Menyimpan...
            </span>
          )}
          {receiverSavedFeedback && !isSavingReceiver && (
            <span className="text-xs text-emerald-700 font-medium flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              Tersimpan
            </span>
          )}
        </div>
      </div>

      {/* Container Centering & Horizontal Scroll di Layar HP */}
      <div className="receipt-scroll-wrapper w-full flex justify-center overflow-x-auto pb-8 px-2">
        <div
          className="shadow-2xl rounded-sm inline-block shrink-0 transition-all origin-top"
          style={{
            transform: isFitScreen ? `scale(${scaleFactor})` : "none",
            marginBottom: isFitScreen ? `-${Math.round((1 - scaleFactor) * 480)}px` : undefined,
          }}
        >
          {/* Receipt Frame - Rasio A5 Landscape (Unslopped Clean Border) */}
          <div
            ref={receiptRef}
            className="receipt-container bg-white"
            style={{
              width: "860px",
              minHeight: "472px",
              height: "auto",
              boxSizing: "border-box",
              backgroundColor: "#ffffff",
              border: "1.5px solid #cbd5e1",
              borderRadius: "4px",
              padding: itemCount >= 5 ? "14px 22px 18px 22px" : "18px 26px 20px 26px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              position: "relative",
              margin: 0,
              fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            }}
          >
          {/* Watermark Logo K Halus di Tengah Background */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "52%",
              transform: "translate(-50%, -50%)",
              opacity: 0.035,
              pointerEvents: "none",
              zIndex: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              userSelect: "none",
            }}
          >
            <img
              src={RECEIPT_LOGO_BASE64}
              alt="Watermark KonveksiHub"
              width={170}
              height={170}
              style={{ width: "170px", height: "170px", objectFit: "contain" }}
            />
          </div>

          {/* 1. Header (Logo, Nama Perusahaan & Kwitansi No) */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              position: "relative",
              zIndex: 1,
              paddingBottom: "10px",
              borderBottom: "2px solid #0066FF",
            }}
          >
            {/* Kiri: Logo K + Nama Perusahaan */}
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <img
                src={RECEIPT_LOGO_BASE64}
                alt="Logo KonveksiHub"
                width={44}
                height={44}
                style={{ width: "44px", height: "44px", objectFit: "contain", flexShrink: 0 }}
              />

              <div>
                <h1
                  style={{
                    fontFamily: "'Mona Sans', 'Inter', sans-serif",
                    fontSize: "22px",
                    fontWeight: "900",
                    color: "#0e0f0c",
                    margin: 0,
                    letterSpacing: "-0.3px",
                    lineHeight: 1.15,
                  }}
                >
                  {receipt.company.name}
                </h1>
                <p
                  style={{
                    fontSize: "10.5px",
                    color: "#454745",
                    margin: "2px 0 0 0",
                    fontWeight: "500",
                    letterSpacing: "0.1px",
                  }}
                >
                  {receipt.company.address} · {receipt.company.phone}
                </p>
              </div>
            </div>

            {/* Kanan: Tipografi KWITANSI / NOTA PESANAN & Nomor */}
            <div style={{ textAlign: "right", whiteSpace: "nowrap", flexShrink: 0, minWidth: "220px" }}>
              <div
                style={{
                  fontFamily: "'Mona Sans', 'Inter', sans-serif",
                  fontSize: receipt.documentType === "NOTA" ? "22px" : "28px",
                  fontWeight: "900",
                  color: "#0e0f0c",
                  letterSpacing: "1px",
                  lineHeight: 1.1,
                  whiteSpace: "nowrap",
                }}
              >
                {receipt.documentType === "NOTA" ? "NOTA PESANAN" : "KWITANSI"}
              </div>
              <div
                style={{
                  fontSize: "12.5px",
                  fontWeight: "600",
                  color: "#454745",
                  marginTop: "3px",
                  letterSpacing: "0.3px",
                  whiteSpace: "nowrap",
                }}
              >
                No: {receipt.receiptNumber}
              </div>
            </div>
          </div>

          {/* 2. Isi Kwitansi (Tabel Detail Transaksi) */}
          <div
            style={{
              position: "relative",
              zIndex: 1,
              margin: "6px 0 4px 0",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: tableFontSize,
              }}
            >
              <tbody>
                <tr>
                  <td
                    style={{
                      width: "215px",
                      padding: rowPadding,
                      color: "#334155",
                      fontWeight: 600,
                      letterSpacing: "0.5px",
                      verticalAlign: "top",
                    }}
                  >
                    {receipt.documentType === "NOTA" ? "NAMA PELANGGAN" : "TELAH DITERIMA DARI"}
                  </td>
                  <td
                    style={{
                      padding: rowPadding,
                      color: "#000000",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.3px",
                    }}
                  >
                    : {receipt.customer.name}
                  </td>
                </tr>

                <tr>
                  <td
                    style={{
                      width: "215px",
                      padding: rowPadding,
                      color: "#334155",
                      fontWeight: 600,
                      letterSpacing: "0.5px",
                      verticalAlign: "top",
                    }}
                  >
                    {receipt.documentType === "NOTA" ? "TOTAL TAGIHAN" : "UANG SEJUMLAH"}
                  </td>
                  <td
                    style={{
                      padding: rowPadding,
                      color: "#000000",
                      fontWeight: 700,
                      fontStyle: "italic",
                      textTransform: "uppercase",
                      lineHeight: 1.35,
                      letterSpacing: "0.2px",
                    }}
                  >
                    : {receipt.amountInWords}
                  </td>
                </tr>

                <tr>
                  <td
                    style={{
                      width: "215px",
                      padding: rowPadding,
                      color: "#334155",
                      fontWeight: 600,
                      letterSpacing: "0.5px",
                      verticalAlign: "top",
                    }}
                  >
                    {receipt.documentType === "NOTA" ? "UNTUK PESANAN" : "UNTUK PEMBAYARAN"}
                  </td>
                  <td
                    style={{
                      padding: rowPadding,
                      color: "#000000",
                      fontWeight: 700,
                      letterSpacing: "0.2px",
                    }}
                  >
                    :{" "}
                    {receipt.items && receipt.items.length > 2
                      ? `Pesanan Custom Apparel & Konveksi (${receipt.items.length} macam item sesuai rincian)`
                      : receipt.items && receipt.items.length > 1
                      ? receipt.items.map((item) => item.description).join(", ")
                      : receipt.paymentFor}
                  </td>
                </tr>

                <tr>
                  <td
                    style={{
                      width: "215px",
                      padding: rowPadding,
                      color: "#334155",
                      fontWeight: 600,
                      letterSpacing: "0.5px",
                      verticalAlign: "top",
                    }}
                  >
                    {receipt.items && receipt.items.length > 1 ? "RINCIAN ITEM" : "JUMLAH"}
                  </td>
                  <td
                    style={{
                      padding: rowPadding,
                      color: "#000000",
                      fontWeight: 700,
                      letterSpacing: "0.2px",
                    }}
                  >
                    {receipt.items && receipt.items.length > 1 ? (
                      <div style={{ display: "flex", gap: "4px" }}>
                        <span>:</span>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "0.5px",
                            fontSize:
                              receipt.items.length >= 5
                                ? "10px"
                                : receipt.items.length >= 3
                                ? "11px"
                                : "11.5px",
                            lineHeight: receipt.items.length >= 5 ? 1.2 : 1.25,
                          }}
                        >
                          {receipt.items.map((item, idx) => (
                            <div key={item.id || idx}>
                              • {item.description}: {item.quantity}{" "}
                              {(item.unit || "pcs").toUpperCase()} x Rp.
                              {Number(item.pricePerUnit).toLocaleString("id-ID")},- = Rp.
                              {Number(item.subtotal).toLocaleString("id-ID")},-
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <span style={{ whiteSpace: "nowrap" }}>
                        : {receipt.quantity || 1} {(receipt.unit || "pcs").toUpperCase()} x Rp.
                        {Number(
                          receipt.pricePerUnit || receipt.amount / (receipt.quantity || 1)
                        ).toLocaleString("id-ID")}
                        ,-
                      </span>
                    )}
                  </td>
                </tr>

                {/* Baris Biaya Tambahan / Ongkos Kirim jika ada */}
                {hasShippingFee && (
                  <tr>
                    <td
                      style={{
                        width: "215px",
                        padding: rowPadding,
                        color: "#334155",
                        fontWeight: 600,
                        letterSpacing: "0.5px",
                        verticalAlign: "top",
                      }}
                    >
                      {(receipt.shippingFeeDescription || "ONGKOS KIRIM").toUpperCase()}
                    </td>
                    <td
                      style={{
                        padding: rowPadding,
                        color: "#000000",
                        fontWeight: 700,
                        letterSpacing: "0.2px",
                      }}
                    >
                      : Rp {Number(receipt.shippingFee).toLocaleString("id-ID")},-
                    </td>
                  </tr>
                )}

                {/* Baris Total Pesanan / Tagihan jika multi-item atau ada biaya tambahan atau nominal pembayaran belum penuh */}
                {receipt.totalPrice !== undefined &&
                  (isMultiItem || hasShippingFee || receipt.totalPrice !== receipt.amount) && (
                    <tr>
                      <td
                        style={{
                          width: "215px",
                          padding: rowPadding,
                          color: "#334155",
                          fontWeight: 600,
                          letterSpacing: "0.5px",
                          verticalAlign: "top",
                        }}
                      >
                        TOTAL PESANAN
                      </td>
                      <td
                        style={{
                          padding: rowPadding,
                          color: "#000000",
                          fontWeight: 700,
                          letterSpacing: "0.2px",
                          whiteSpace: "nowrap",
                        }}
                      >
                        : Rp {Number(receipt.totalPrice).toLocaleString("id-ID")},-
                      </td>
                    </tr>
                  )}

                {/* Baris Pembayaran Sebelumnya jika ada DP / cicilan sebelumnya */}
                {hasPreviousPaid && (
                  <tr>
                    <td
                      style={{
                        width: "215px",
                        padding: rowPadding,
                        color: "#334155",
                        fontWeight: 600,
                        letterSpacing: "0.5px",
                        verticalAlign: "top",
                      }}
                    >
                      {receipt.documentType === "NOTA" ? "SUDAH DIBAYAR" : "SUDAH DIBAYAR SEBELUMNYA"}
                    </td>
                    <td
                      style={{
                        padding: rowPadding,
                        color: "#000000",
                        fontWeight: 700,
                        letterSpacing: "0.2px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      : Rp {previousPaid.toLocaleString("id-ID")},-
                    </td>
                  </tr>
                )}

                {/* Baris Sisa Pembayaran */}
                {receipt.remainingAmount !== undefined && (
                  <tr>
                    <td
                      style={{
                        width: "215px",
                        padding: rowPadding,
                        color: "#334155",
                        fontWeight: 600,
                        letterSpacing: "0.5px",
                        verticalAlign: "top",
                      }}
                    >
                      SISA PEMBAYARAN
                    </td>
                    <td
                      style={{
                        padding: rowPadding,
                        color: "#000000",
                        fontWeight: 700,
                        letterSpacing: "0.2px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {receipt.paymentType === "UNPAID" ||
                      (receipt.remainingAmount === receipt.totalPrice &&
                        (!receipt.totalPaid || receipt.totalPaid === 0)) ? (
                        <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", whiteSpace: "nowrap" }}>
                          <span style={{ whiteSpace: "nowrap" }}>
                            : Rp {Number(receipt.remainingAmount).toLocaleString("id-ID")},-
                          </span>
                          <span
                            style={{
                              fontSize: "10px",
                              fontWeight: 800,
                              padding: "1.5px 6.5px",
                              borderRadius: "4px",
                              backgroundColor: "#fee2e2",
                              color: "#b91c1c",
                              border: "1px solid #fecaca",
                              letterSpacing: "0.4px",
                              lineHeight: 1.2,
                              whiteSpace: "nowrap",
                            }}
                          >
                            BELUM DIBAYAR
                          </span>
                        </div>
                      ) : receipt.remainingAmount > 0 ? (
                        <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", whiteSpace: "nowrap" }}>
                          <span style={{ whiteSpace: "nowrap" }}>
                            : Rp {Number(receipt.remainingAmount).toLocaleString("id-ID")},-
                          </span>
                          <span
                            style={{
                              fontSize: "11px",
                              fontWeight: 700,
                              color: "#b45309",
                              letterSpacing: "0.2px",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {receipt.paymentType === "DP"
                              ? "(Belum Lunas · DP)"
                              : receipt.paymentType === "CICILAN"
                              ? "(Belum Lunas · Cicilan)"
                              : "(Belum Lunas)"}
                          </span>
                        </div>
                      ) : (
                        <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", whiteSpace: "nowrap" }}>
                          <span style={{ whiteSpace: "nowrap" }}>: Rp 0,-</span>
                          <span
                            style={{
                              fontSize: "11px",
                              fontWeight: 700,
                              color: "#0f766e",
                              letterSpacing: "0.2px",
                              whiteSpace: "nowrap",
                            }}
                          >
                            (Lunas)
                          </span>
                        </div>
                      )}
                    </td>
                  </tr>
                )}

                <tr>
                  <td
                    style={{
                      width: "215px",
                      padding: rowPadding,
                      color: "#334155",
                      fontWeight: 600,
                      letterSpacing: "0.5px",
                      verticalAlign: "top",
                    }}
                  >
                    {receipt.documentType === "NOTA" ? "REKENING TUJUAN" : "METODE PEMBAYARAN"}
                  </td>
                  <td
                    style={{
                      padding: rowPadding,
                      color: "#000000",
                      fontWeight: 600,
                      letterSpacing: "0.2px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    : {displayPaymentMethod}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 3. Footer: Kotak Nominal Berbingkai Emas dengan Info DP/Lunas/Sisa & Tanda Tangan Penerima */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              position: "relative",
              zIndex: 1,
              paddingBottom: "2px",
            }}
          >
            {/* Kiri: Kotak Nominal Persegi Panjang Tegas (Gaya Kwitansi Resmi) */}
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <div
                style={{
                  backgroundColor: "#ffffff",
                  border: "1.5px solid #0e0f0c",
                  borderRadius: "0px",
                  padding: "8px 18px 9px 18px",
                  display: "inline-flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  minWidth: "260px",
                  width: "fit-content",
                }}
              >
                <div
                  style={{
                    fontSize: "9.5px",
                    fontWeight: "700",
                    color: "#454745",
                    letterSpacing: "0.6px",
                    textTransform: "uppercase",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    lineHeight: 1.2,
                    marginBottom: "2px",
                    whiteSpace: "nowrap",
                  }}
                >
                  <span>
                    {receipt.documentType === "NOTA" || receipt.paymentType === "UNPAID"
                      ? "TOTAL TAGIHAN"
                      : "PEMBAYARAN"}
                  </span>
                  <span style={{ color: "#cbd5e1" }}>·</span>
                  <span
                    style={{
                      color:
                        receipt.paymentType === "UNPAID"
                          ? "#b91c1c"
                          : receipt.remainingAmount && receipt.remainingAmount > 0
                          ? "#b45309"
                          : "#0f766e",
                      fontWeight: "800",
                    }}
                  >
                    {receipt.paymentType === "UNPAID"
                      ? "BELUM DIBAYAR (NOTA)"
                      : receipt.paymentType === "DP"
                      ? "UANG MUKA (DP)"
                      : receipt.paymentType === "CICILAN"
                      ? "CICILAN"
                      : "PELUNASAN / LUNAS"}
                  </span>
                </div>

                {/* Nominal Angka Utama */}
                <div
                  style={{
                    fontFamily: "'Mona Sans', 'Inter', sans-serif",
                    fontSize: "24px",
                    fontWeight: "900",
                    color: "#0e0f0c",
                    letterSpacing: "-0.3px",
                    lineHeight: 1.1,
                    whiteSpace: "nowrap",
                    display: "flex",
                    alignItems: "baseline",
                    gap: "5px",
                  }}
                >
                  <span style={{ fontSize: "15px", fontWeight: "700", color: "#454745" }}>Rp</span>
                  <span>{receipt.amount.toLocaleString("id-ID")}</span>
                </div>
              </div>

              {/* Keterangan Kurang Berapa / Sisa Tagihan */}
              <div
                style={{
                  fontSize: "10.5px",
                  fontWeight: "700",
                  letterSpacing: "0.2px",
                  paddingLeft: "4px",
                  lineHeight: 1.2,
                  marginTop: "1px",
                }}
              >
                {receipt.paymentType === "UNPAID" ||
                (receipt.remainingAmount &&
                  receipt.remainingAmount === receipt.totalPrice &&
                  (!receipt.totalPaid || receipt.totalPaid === 0)) ? (
                  <span style={{ color: "#dc2626", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <span>Status:</span>
                    <span style={{ fontWeight: "800", color: "#b91c1c" }}>
                      Belum Dibayar (Sisa: Rp {Number(receipt.remainingAmount || receipt.totalPrice).toLocaleString("id-ID")},-)
                    </span>
                  </span>
                ) : receipt.remainingAmount !== undefined && receipt.remainingAmount > 0 ? (
                  <span style={{ color: "#b45309", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <span>Sisa Kurang:</span>
                    <span style={{ fontWeight: "800", color: "#9a3412" }}>
                      Rp {Number(receipt.remainingAmount).toLocaleString("id-ID")},-
                    </span>
                    <span style={{ fontSize: "10px", fontWeight: "600", color: "#64748b" }}>(Wajib Dilunasi)</span>
                  </span>
                ) : (
                  <span style={{ color: "#15803d", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                    <span>Status Tagihan:</span>
                    <span style={{ fontWeight: "800", color: "#166534" }}>LUNAS (Tidak ada sisa)</span>
                  </span>
                )}
              </div>
            </div>

            {/* Kanan: Tanggal, Penerima, Stempel Bulat + TTD Otentik, Nama Penerima */}
            <div
              style={{
                textAlign: "center",
                minWidth: "210px",
                paddingRight: "4px",
                paddingBottom: "2px",
              }}
            >
              <div
                style={{
                  fontSize: "11.5px",
                  color: "#0f172a",
                  fontWeight: "500",
                  letterSpacing: "0.2px",
                  lineHeight: 1.2,
                }}
              >
                {formattedDate}
              </div>

              <div
                style={{
                  fontSize: "11.5px",
                  color: "#0f172a",
                  fontWeight: "600",
                  marginTop: "1px",
                  lineHeight: 1.2,
                }}
              >
                {receipt.documentType === "NOTA" ? "Hormat Kami" : "Penerima"}
              </div>

              {/* Area Stempel & Tanda Tangan Fiktif (SVG) */}
              <div
                style={{
                  position: "relative",
                  width: "160px",
                  height: "76px",
                  margin: "1px auto",
                }}
              >
                {receipt.signatureType !== "NONE" && (
                  <img
                    src={
                      receipt.signatureType === "AHMAD"
                        ? RECEIPT_TTD_AHMAD_BASE64
                        : RECEIPT_TTD_BASE64
                    }
                    alt={`Tanda Tangan ${receipt.receivedBy}`}
                    width={112}
                    height={76}
                    style={{
                      position: "absolute",
                      left: receipt.signatureType === "AHMAD" ? "38px" : "44px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      width: receipt.signatureType === "AHMAD" ? "112px" : "102px",
                      height: receipt.signatureType === "AHMAD" ? "76px" : "70px",
                      objectFit: "contain",
                      zIndex: 1,
                    }}
                  />
                )}

                <img
                  src={RECEIPT_STEMPEL_BASE64}
                  alt="Stempel KonveksiHub"
                  width={76}
                  height={76}
                  style={{
                    position: "absolute",
                    left: receipt.signatureType === "NONE" ? "42px" : "4px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: "76px",
                    height: "76px",
                    objectFit: "contain",
                    mixBlendMode: "multiply",
                    zIndex: 2,
                  }}
                />
              </div>

              {/* Nama Penerima */}
              <div
                style={{
                  fontSize: "11.5px",
                  fontWeight: "700",
                  color: "#0f172a",
                  letterSpacing: "0.3px",
                  lineHeight: 1.2,
                }}
              >
                ( {receipt.receivedBy} )
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Modal Pratinjau Gambar Khusus iPhone / Mobile (100% Solusi Gambar Berantakan / Gagal Simpan) */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm p-3 sm:p-6 flex items-center justify-center overflow-y-auto animate-in fade-in duration-200"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                  Pratinjau Gambar {receipt.documentType === "NOTA" ? "Nota" : "Kwitansi"}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  #{receipt.receiptNumber} • Kualitas Tinggi HD
                </p>
              </div>
              <button
                onClick={() => setPreviewImage(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Info Khusus Pengguna iPhone */}
            <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 rounded-xl p-3 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
              <Smartphone className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Tips Khusus Pengguna iPhone / Safari:</span>
                <p className="mt-0.5 leading-relaxed">
                  Tekan dan tahan (<strong>Long-Press</strong>) gambar di bawah, lalu pilih <strong>&quot;Simpan Gambar&quot;</strong> (ke Galeri Foto) atau <strong>&quot;Bagikan&quot;</strong> langsung ke WhatsApp klien.
                </p>
              </div>
            </div>

            {/* Render Gambar Hasil Capture */}
            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-inner bg-slate-50 dark:bg-slate-950 flex justify-center p-2">
              <img
                src={previewImage}
                alt="Pratinjau Kwitansi"
                className="w-full h-auto rounded shadow-sm object-contain max-h-[55vh]"
              />
            </div>

            {/* Tombol Aksi */}
            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              {typeof navigator !== "undefined" && typeof navigator.share === "function" && (
                <button
                  onClick={async () => {
                    try {
                      const res = await fetch(previewImage);
                      const blob = await res.blob();
                      const file = new File(
                        [blob],
                        `${receipt.documentType === "NOTA" ? "Nota" : "Kwitansi"}-${receipt.receiptNumber}.png`,
                        { type: "image/png" }
                      );
                      if (navigator.canShare && navigator.canShare({ files: [file] })) {
                        await navigator.share({
                          files: [file],
                          title: `Kwitansi #${receipt.receiptNumber}`,
                          text: `Kwitansi Pembayaran ${receipt.company.name}`,
                        });
                      }
                    } catch (e: any) {
                      if (e.name !== "AbortError") {
                        console.warn(e);
                      }
                    }
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Bagikan ke WhatsApp</span>
                </button>
              )}

              <a
                href={previewImage}
                download={`${receipt.documentType === "NOTA" ? "Nota" : "Kwitansi"}-${receipt.receiptNumber}.png`}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download File</span>
              </a>

              <button
                onClick={() => setPreviewImage(null)}
                className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
