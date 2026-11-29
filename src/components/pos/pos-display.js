// Shared display helpers for the POS terminal. Money follows the dashboard
// convention: "Rs. 1,250" with en-IN grouping

export function formatMoney(value) {
  return `Rs. ${(Number(value) || 0).toLocaleString('en-IN')}`;
}

export function cartUnits(items) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

// quantity must be a whole number between 1 and the product's stock.
export function clampQuantity(value, stock) {
  const parsed = Math.floor(Number(value));
  if (!Number.isFinite(parsed)) return 1;
  const max = Math.max(1, Number(stock) || 1);
  return Math.min(Math.max(parsed, 1), max);
}
