export interface RawOrderItemInput {
  description: string;
  quantity: number | string;
  unit?: string | null;
  pricePerUnit: number | string;
}

export interface NormalizedOrderItem {
  description: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  subtotal: number;
}

export function normalizeOrderItems(items: RawOrderItemInput[]): {
  items: NormalizedOrderItem[];
  description: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  totalPrice: number;
} {
  const normalized: NormalizedOrderItem[] = items
    .map((item) => {
      const description = String(item.description || "").trim();
      const quantity = parseInt(String(item.quantity), 10) || 0;
      const unit = String(item.unit || "pcs").trim() || "pcs";
      const pricePerUnit = parseFloat(String(item.pricePerUnit)) || 0;
      const subtotal = quantity * pricePerUnit;
      return { description, quantity, unit, pricePerUnit, subtotal };
    })
    .filter(
      (item) =>
        item.description.length > 0 && item.quantity > 0 && item.pricePerUnit >= 0
    );

  if (normalized.length === 0) {
    throw new Error("Minimal harus ada 1 item pesanan yang valid");
  }

  const totalPrice = normalized.reduce((sum, item) => sum + item.subtotal, 0);
  const totalQuantity = normalized.reduce((sum, item) => sum + item.quantity, 0);
  const uniqueUnits = Array.from(new Set(normalized.map((item) => item.unit)));

  const description =
    normalized.length === 1
      ? normalized[0].description
      : normalized.map((item) => item.description).join(", ");

  const unit = uniqueUnits.length === 1 ? uniqueUnits[0] : "item";
  const pricePerUnit =
    normalized.length === 1
      ? normalized[0].pricePerUnit
      : totalQuantity > 0
      ? Number((totalPrice / totalQuantity).toFixed(2))
      : 0;

  return {
    items: normalized,
    description,
    quantity: totalQuantity,
    unit,
    pricePerUnit,
    totalPrice,
  };
}

