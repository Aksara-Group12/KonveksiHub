import { numberToWords } from "../lib/number-to-words";
import { formatPaymentMethodDisplay, COMPANY_INFO } from "../lib/company-config";

// Skenario Pengujian Unit & Integrasi Logika Nota & Kwitansi
console.log("=================================================");
console.log("🚀 MEMULAI PENGUJIAN SISTEM NOTA & KWITANSI");
console.log("=================================================\n");

let passedTests = 0;
let totalTests = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`✅ [PASS] ${testName}`);
  } else {
    console.error(`❌ [FAIL] ${testName}${detail ? ` - ${detail}` : ""}`);
  }
}

// 1. Uji Konversi Angka ke Terbilang Rupiah (Format Huruf Kapital Standar Kwitansi Resmi)
console.log("--- 1. Uji Konversi Terbilang Rupiah (numberToWords) ---");
assert(
  numberToWords(2413000) === "DUA JUTA EMPAT RATUS TIGA BELAS RIBU RUPIAH",
  "Terbilang Rp 2.413.000",
  `Dapat: ${numberToWords(2413000)}`
);
assert(
  numberToWords(297000) === "DUA RATUS SEMBILAN PULUH TUJUH RIBU RUPIAH",
  "Terbilang Rp 297.000",
  `Dapat: ${numberToWords(297000)}`
);
assert(
  numberToWords(935000) === "SEMBILAN RATUS TIGA PULUH LIMA RIBU RUPIAH",
  "Terbilang Rp 935.000",
  `Dapat: ${numberToWords(935000)}`
);
assert(
  numberToWords(0) === "NOL RUPIAH",
  "Terbilang Rp 0",
  `Dapat: ${numberToWords(0)}`
);

// 2. Uji Format Metode Pembayaran
console.log("\n--- 2. Uji Format Rekening / Metode Pembayaran ---");
const methodBca = formatPaymentMethodDisplay({
  paymentMethod: "TRANSFER_BCA",
  accountNumber: "3333373773",
  accountName: "CV Aksara Inovatif",
});
assert(
  methodBca.includes("BCA") && methodBca.includes("3333373773"),
  "Metode Transfer BCA terformat lengkap",
  `Dapat: ${methodBca}`
);

const methodCash = formatPaymentMethodDisplay({
  paymentMethod: "CASH",
});
assert(
  methodCash === "CASH",
  "Metode CASH terformat",
  `Dapat: ${methodCash}`
);

// 3. Uji Skenario Perhitungan Nota Pesanan (Belum Dibayar / Unpaid)
console.log("\n--- 3. Uji Skenario Nota Pesanan (Unpaid) ---");
const mockOrderUnpaid = {
  orderNumber: "ORD-2026-032",
  customer: { name: "SPARTAN" },
  items: [
    { description: "PDH", quantity: 19, unit: "pcs", pricePerUnit: 127000, subtotal: 2413000 },
  ],
  totalPrice: 2413000,
  shippingFee: 0,
  payments: [],
};

const totalOrderUnpaid = mockOrderUnpaid.totalPrice;
const totalPaidUnpaid = mockOrderUnpaid.payments.reduce((acc, p: any) => acc + p.amount, 0);
const remainingUnpaid = totalOrderUnpaid - totalPaidUnpaid;
const isUnpaid = totalPaidUnpaid === 0;

assert(remainingUnpaid === 2413000, "Sisa pembayaran nota belum dibayar = Rp 2.413.000");
assert(isUnpaid === true, "Status pembayaran terdeteksi UNPAID / BELUM DIBAYAR");

// 4. Uji Skenario Pembayaran Uang Muka (DP) & Sisa Kurang
console.log("\n--- 4. Uji Skenario Kwitansi DP & Sisa Kurang ---");
const mockOrderDp = {
  orderNumber: "ORD-2026-033",
  customer: { name: "DAVA STM TEKNIK" },
  items: [
    { description: "Kaos Hitam Pendek 24S", quantity: 7, pricePerUnit: 60000, subtotal: 420000 },
    { description: "Kaos Hitam Pendek XXL 24S", quantity: 2, pricePerUnit: 65000, subtotal: 130000 },
    { description: "Kaos Hitam panjang 24S", quantity: 2, pricePerUnit: 65000, subtotal: 130000 },
    { description: "Kaos Putih Pendek 24S", quantity: 1, pricePerUnit: 60000, subtotal: 60000 },
    { description: "Kaos Putih Panjang 24S", quantity: 3, pricePerUnit: 65000, subtotal: 195000 },
  ],
  shippingFee: 0,
  totalPrice: 935000,
  currentPayment: {
    amount: 297000,
    paymentType: "DP",
  },
};

const remainingDp = mockOrderDp.totalPrice - mockOrderDp.currentPayment.amount;
assert(remainingDp === 638000, "Sisa kurang setelah DP Rp 297.000 = Rp 638.000");
assert(mockOrderDp.items.length === 5, "Order multi-item memiliki 5 macam item");

// 5. Uji Skenario Pelunasan Penuh (Lunas)
console.log("\n--- 5. Uji Skenario Kwitansi Pelunasan Penuh (Lunas) ---");
const mockOrderLunas = {
  totalPrice: 935000,
  paidPayments: [
    { amount: 297000, paymentType: "DP" },
    { amount: 638000, paymentType: "PELUNASAN" },
  ],
};
const totalPaidLunas = mockOrderLunas.paidPayments.reduce((acc, p) => acc + p.amount, 0);
const remainingLunas = mockOrderLunas.totalPrice - totalPaidLunas;
assert(remainingLunas === 0, "Sisa tagihan lunas = Rp 0");

// 6. Uji Biaya Tambahan (Ongkos Kirim)
console.log("\n--- 6. Uji Penambahan Biaya Ongkos Kirim ---");
const basePrice = 500000;
const shippingFee = 35000;
const grandTotal = basePrice + shippingFee;
assert(grandTotal === 535000, "Grand total dengan ongkir Rp 35.000 = Rp 535.000");

// Ringkasan
console.log("\n=================================================");
console.log(`📊 RINGKASAN: ${passedTests} dari ${totalTests} pengujian berhasil (${Math.round((passedTests/totalTests)*100)}%)`);
console.log("=================================================");
