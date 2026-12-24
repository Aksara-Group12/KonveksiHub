// Company Information for Receipt/Invoice
export const COMPANY_INFO = {
  name: "KONVEKSIHUB",
  address: "Jl. Merdeka Raya No. 88, Bandung",
  phone: "Telp. 0812-0000-8899",
  logo: "/logo.png",

  // Rekening fiktif untuk demo portofolio
  banks: [
    {
      id: "bca-cv",
      name: "BCA",
      accountNumber: "8800123456",
      accountName: "A.N KonveksiHub Studio",
    },
    {
      id: "mandiri-cv",
      name: "Mandiri",
      accountNumber: "130009876543",
      accountName: "A.N KonveksiHub Studio",
    },
  ],

  defaultReceiverName: "Budi Santoso",

  defaultBank: {
    id: "bca-cv",
    name: "BCA",
    accountNumber: "8800123456",
    accountName: "A.N KonveksiHub Studio",
    paymentMethod: "Transfer BCA",
    displayText: "Transfer BCA - 8800123456 A.N KonveksiHub Studio",
  },
  accountNumber: "8800123456",
  accountName: "A.N KonveksiHub Studio",
  bankName: "BCA",
  defaultBankInfo: "Transfer BCA - 8800123456 A.N KonveksiHub Studio",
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
    id: "budi",
    label: "Budi Santoso",
    name: "Budi Santoso",
    defaultSignatureType: "DEFAULT",
  },
  {
    id: "rina",
    label: "Rina Wijaya",
    name: "Rina Wijaya",
    defaultSignatureType: "AHMAD",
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
  { id: "DEFAULT", label: "TTD Budi Santoso (Fiktif)" },
  { id: "AHMAD", label: "TTD Rina Wijaya (Fiktif)" },
  { id: "NONE", label: "Tanpa TTD (Stempel Saja)" },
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
    label: `Transfer ${bank.name} - ${bank.accountNumber} ${bank.accountName}`,
    paymentMethod: `Transfer ${bank.name}`,
    accountNumber: bank.accountNumber,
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
  if (!payment) return "Transfer BCA - 8800123456 A.N KonveksiHub Studio";
  let display = (payment.paymentMethod || "Transfer BCA").replace(/\s*-\s*$/, "").trim();
  if (payment.accountNumber && !display.includes(payment.accountNumber)) {
    display += ` - ${payment.accountNumber}${payment.accountName ? ` ${payment.accountName}` : ""}`;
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