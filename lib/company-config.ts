// Company Information for Receipt/Invoice
export const COMPANY_INFO = {
  name: "CV. AKSARA INOVATIF",
  address: "Dsn Gumuk Bago, Desa Nogosari, Kec Rambipuji",
  phone: "08xx-xxxx-xxxx",
  logo: "/logo.png", // Path to company logo

  // Bank accounts for transfer (disembunyikan untuk portofolio)
  banks: [
    {
      id: "bca-cv",
      name: "BCA",
      accountNumber: "",
      accountName: "A.N CV Aksara Inovatif",
    },
    {
      id: "qris-cv",
      name: "QRIS",
      accountNumber: "",
      accountName: "KonveksiHub Official",
    },
  ],

  // Default receiver name for receipts
  defaultReceiverName: "Admin Konveksi",

  // Default official bank account
  defaultBank: {
    id: "bca-cv",
    name: "BCA",
    accountNumber: "",
    accountName: "A.N CV Aksara Inovatif",
    paymentMethod: "Transfer BCA",
    displayText: "Transfer BCA - A.N CV Aksara Inovatif",
  },
  accountNumber: "",
  accountName: "A.N CV Aksara Inovatif",
  bankName: "BCA",
  defaultBankInfo: "Transfer BCA - A.N CV Aksara Inovatif",
};

export interface ReceiverPreset {
  id: string;
  label: string;
  name: string;
  defaultSignatureType: SignatureType;
}

export type SignatureType = "DEFAULT" | "AHMAD" | "NONE";

export const RECEIVER_PRESETS: ReceiverPreset[] = [
  {
    id: "admin",
    label: "Admin Konveksi",
    name: "Admin Konveksi",
    defaultSignatureType: "NONE",
  },
  {
    id: "kasir",
    label: "Kasir / Keuangan",
    name: "Kasir / Keuangan",
    defaultSignatureType: "NONE",
  },
];

export const CUSTOM_RECEIVER_ID = "custom";

export function findMatchingReceiverPresetId(receivedBy?: string | null): string {
  const normalized = (receivedBy || COMPANY_INFO.defaultReceiverName).trim().toLowerCase();
  const match = RECEIVER_PRESETS.find((p) => p.name.toLowerCase() === normalized);
  return match ? match.id : RECEIVER_PRESETS[0].id;
}

export const SIGNATURE_OPTIONS: Array<{
  id: SignatureType;
  label: string;
}> = [
  { id: "NONE", label: "Tanpa TTD & Stempel" },
];

export interface PaymentMethodPreset {
  id: string;
  label: string;
  paymentMethod: string;
  accountNumber: string | null;
  accountName: string | null;
  bankName: string | null;
}

export const CUSTOM_PAYMENT_METHOD_ID = "__custom__";

export const PAYMENT_METHOD_PRESETS: PaymentMethodPreset[] = [
  ...COMPANY_INFO.banks.map((bank) => ({
    id: bank.id,
    label: `Transfer ${bank.name} - ${bank.accountName}`,
    paymentMethod: `Transfer ${bank.name}`,
    accountNumber: bank.accountNumber || null,
    accountName: bank.accountName,
    bankName: bank.name,
  })),
  {
    id: "cash",
    label: "Tunai / Cash",
    paymentMethod: "Tunai / Cash",
    accountNumber: null,
    accountName: null,
    bankName: null,
  },
];

export function formatPaymentMethodDisplay(payment: {
  paymentMethod?: string | null;
  bankName?: string | null;
  accountNumber?: string | null;
  accountName?: string | null;
}): string {
  if (!payment) return "Transfer BCA - A.N CV Aksara Inovatif";
  const display = (payment.paymentMethod || "Transfer BCA").replace(/\s*-\s*$/, "").trim();
  if (payment.accountName && !display.includes(payment.accountName)) {
    return `${display} - ${payment.accountName}`;
  }
  return display;
}

export function findMatchingPaymentPresetId(payment: {
  paymentMethod?: string | null;
  accountNumber?: string | null;
  accountName?: string | null;
}): string {
  const formatted = formatPaymentMethodDisplay(payment).toLowerCase();
  const matched = PAYMENT_METHOD_PRESETS.find((preset) => {
    if (preset.accountNumber && payment.accountNumber) {
      return (
        preset.accountNumber === payment.accountNumber &&
        (preset.accountName || "").toLowerCase() === (payment.accountName || "").toLowerCase()
      );
    }
    return preset.label.toLowerCase() === formatted || preset.paymentMethod.toLowerCase() === formatted;
  });

  if (matched) return matched.id;
  if (["cash", "tunai"].includes((payment.paymentMethod || "").trim().toLowerCase())) {
    return "cash";
  }
  return CUSTOM_PAYMENT_METHOD_ID;
}

// Unit options for products
export const UNIT_OPTIONS = [
  { value: "pcs", label: "Pcs" },
  { value: "lusin", label: "Lusin" },
  { value: "kodi", label: "Kodi" },
  { value: "meter", label: "Meter" },
  { value: "roll", label: "Roll" },
];

// Order status labels
export const ORDER_STATUS_LABELS = {
  PENDING: "Menunggu",
  PRODUCTION: "Produksi",
  READY: "Siap Diambil",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
};

// Payment type labels
export const PAYMENT_TYPE_LABELS = {
  DP: "DP (Down Payment)",
  CICILAN: "Cicilan",
  PELUNASAN: "Pelunasan",
};

// Status colors for UI
export const STATUS_COLORS = {
  PENDING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-950/60 dark:text-yellow-300 dark:border dark:border-yellow-900/50",
  PRODUCTION: "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 dark:border dark:border-blue-900/50",
  READY: "bg-green-100 text-green-800 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border dark:border-emerald-900/50",
  COMPLETED: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 dark:border dark:border-slate-700",
  CANCELLED: "bg-red-100 text-red-800 dark:bg-rose-950/60 dark:text-rose-300 dark:border dark:border-rose-900/50",
};

// testing bos