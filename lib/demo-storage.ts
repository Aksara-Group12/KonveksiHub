export interface DemoOrderItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  subtotal: number;
}

export interface DemoPayment {
  id: string;
  receiptNumber: string;
  paymentType: "DP" | "CICILAN" | "PELUNASAN";
  amount: number;
  paymentMethod: string;
  paymentDate: string;
  notes?: string;
}

export interface DemoOrder {
  id: string;
  orderNumber: string;
  description: string;
  quantity: number;
  unit: string;
  totalPrice: number;
  shippingFee: number;
  shippingFeeDescription?: string;
  paidAmount: number;
  remainingAmount: number;
  status: "PENDING" | "PRODUCTION" | "READY" | "COMPLETED" | "CANCELLED";
  orderDate: string;
  customer: {
    name: string;
    phone: string;
  };
  items: DemoOrderItem[];
  payments: DemoPayment[];
}

const LOCAL_KEY = "konveksihub_demo_orders_v2";
const SESSION_KEY = "konveksihub_demo_session_active";

function buildInitialDemoOrders(): DemoOrder[] {
  const now = new Date();
  const todayIso = now.toISOString();
  const twoDaysAgo = new Date(now.getTime() - 2 * 86400000).toISOString();
  const fiveDaysAgo = new Date(now.getTime() - 5 * 86400000).toISOString();

  return [
    {
      id: "demo-ord-1",
      orderNumber: "ORD-2026-041",
      description: "Lanyard Printing 2cm Fullcolor",
      quantity: 300,
      unit: "pcs",
      totalPrice: 2595000,
      shippingFee: 45000,
      shippingFeeDescription: "Ongkir Cargo",
      paidAmount: 1500000,
      remainingAmount: 1095000,
      status: "PRODUCTION",
      orderDate: todayIso,
      customer: {
        name: "Panitia Seminar Nasional",
        phone: "0812-0000-1122",
      },
      items: [
        {
          id: "demo-item-1",
          description: "Lanyard Printing 2cm Fullcolor",
          quantity: 300,
          unit: "pcs",
          pricePerUnit: 8500,
          subtotal: 2550000,
        },
      ],
      payments: [
        {
          id: "demo-pay-1",
          receiptNumber: "KW-2026-041-1",
          paymentType: "DP",
          amount: 1500000,
          paymentMethod: "Transfer Bank",
          paymentDate: todayIso,
          notes: "DP awal produksi",
        },
      ],
    },
    {
      id: "demo-ord-2",
      orderNumber: "ORD-2026-040",
      description: "Kaos Polo Lacoste Bordir",
      quantity: 120,
      unit: "pcs",
      totalPrice: 7200000,
      shippingFee: 0,
      paidAmount: 7200000,
      remainingAmount: 0,
      status: "READY",
      orderDate: twoDaysAgo,
      customer: {
        name: "Komunitas Desain Jember",
        phone: "0813-0000-3344",
      },
      items: [
        {
          id: "demo-item-2",
          description: "Kaos Polo Lacoste Bordir",
          quantity: 120,
          unit: "pcs",
          pricePerUnit: 60000,
          subtotal: 7200000,
        },
      ],
      payments: [
        {
          id: "demo-pay-2",
          receiptNumber: "KW-2026-040-1",
          paymentType: "DP",
          amount: 3000000,
          paymentMethod: "Transfer Bank",
          paymentDate: twoDaysAgo,
        },
        {
          id: "demo-pay-3",
          receiptNumber: "KW-2026-040-2",
          paymentType: "PELUNASAN",
          amount: 4200000,
          paymentMethod: "Tunai / Cash",
          paymentDate: todayIso,
        },
      ],
    },
    {
      id: "demo-ord-3",
      orderNumber: "ORD-2026-039",
      description: "Seragam Kerja Drill",
      quantity: 50,
      unit: "pcs",
      totalPrice: 5750000,
      shippingFee: 0,
      paidAmount: 2000000,
      remainingAmount: 3750000,
      status: "PENDING",
      orderDate: fiveDaysAgo,
      customer: {
        name: "PT Nusantara Maju",
        phone: "0857-0000-5566",
      },
      items: [
        {
          id: "demo-item-3",
          description: "Seragam Kerja Drill",
          quantity: 50,
          unit: "pcs",
          pricePerUnit: 115000,
          subtotal: 5750000,
        },
      ],
      payments: [
        {
          id: "demo-pay-4",
          receiptNumber: "KW-2026-039-1",
          paymentType: "DP",
          amount: 2000000,
          paymentMethod: "QRIS",
          paymentDate: fiveDaysAgo,
        },
      ],
    },
  ];
}

export function loadDemoOrders(): DemoOrder[] {
  if (typeof window === "undefined") return [];

  // Jika sessionStorage belum aktif (user baru buka / habis keluar tab/browser),
  // hapus data inputan lama di localStorage dan mulai dari seed awal.
  if (!sessionStorage.getItem(SESSION_KEY)) {
    localStorage.removeItem(LOCAL_KEY);
    const seed = buildInitialDemoOrders();
    localStorage.setItem(LOCAL_KEY, JSON.stringify(seed));
    sessionStorage.setItem(SESSION_KEY, "1");
    return seed;
  }

  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) {
      const seed = buildInitialDemoOrders();
      localStorage.setItem(LOCAL_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : buildInitialDemoOrders();
  } catch {
    return buildInitialDemoOrders();
  }
}

export function saveDemoOrders(orders: DemoOrder[]): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(SESSION_KEY, "1");
  localStorage.setItem(LOCAL_KEY, JSON.stringify(orders));
}

export function resetDemoOrders(): DemoOrder[] {
  if (typeof window === "undefined") return [];
  const seed = buildInitialDemoOrders();
  sessionStorage.setItem(SESSION_KEY, "1");
  localStorage.setItem(LOCAL_KEY, JSON.stringify(seed));
  return seed;
}

export function getDemoOrderById(id: string): DemoOrder | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    const list: DemoOrder[] = raw ? JSON.parse(raw) : buildInitialDemoOrders();
    return list.find((o) => o.id === id) || null;
  } catch {
    return null;
  }
}
