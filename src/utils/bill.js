// Builds one customer bill from one or more orders of the same visit.
// Pure function: no Firestore, no DOM. Cancelled orders are never billed.

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

export function isBillable(order) {
  return Boolean(order) && (order.status || '').toLowerCase() !== 'cancelled';
}

export function buildBill(orders) {
  const billable = (orders || []).filter(isBillable);

  // Same dish at the same price ordered twice (e.g. two rounds of coffee) = one line.
  const lines = new Map();
  for (const order of billable) {
    for (const item of order.items || []) {
      const price = Number(item.price) || 0;
      const qty = Number(item.qty) || 0;
      if (qty <= 0) continue;
      const key = `${item.itemId || item.name}|${price}`;
      const line = lines.get(key) || { name: item.name, price, qty: 0, isVeg: item.isVeg };
      line.qty += qty;
      lines.set(key, line);
    }
  }
  const items = [...lines.values()].map((l) => ({ ...l, amount: round2(l.price * l.qty) }));

  // Subtotal is recomputed from the lines; tax comes from what each order actually
  // charged, so the printed bill always matches what the guest saw at checkout.
  const subtotal = round2(items.reduce((s, l) => s + l.amount, 0));
  const taxAmount = round2(billable.reduce((s, o) => s + (Number(o.taxAmount) || 0), 0));
  const taxPercents = [...new Set(billable.map((o) => Number(o.taxPercent) || 0))];
  const taxPercent = taxPercents.length === 1 ? taxPercents[0] : null;

  const total = round2(subtotal + taxAmount);
  const grandTotal = Math.round(total);
  const roundOff = round2(grandTotal - total);

  const tables = [...new Set(billable.map((o) => o.tableNumber).filter((n) => n != null))].sort((a, b) => a - b);
  const phones = [...new Set(billable.map((o) => o.customerPhone).filter(Boolean))];

  return {
    orders: billable,
    orderNumbers: billable.map((o) => o.orderNumber || o.id),
    items,
    itemCount: items.reduce((s, l) => s + l.qty, 0),
    subtotal,
    taxAmount,
    taxPercent,
    roundOff,
    grandTotal,
    tables,
    phones,
  };
}

// 9876543210 -> 98XXXXX210 (the bill is left on the table; don't print the full number).
export function maskMobile(phone) {
  const d = String(phone || '').replace(/\D/g, '').slice(-10);
  if (d.length !== 10) return '';
  return `${d.slice(0, 2)}XXXXX${d.slice(7)}`;
}
