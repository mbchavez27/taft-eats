/** Without spaces at the ends or twice in a row. */
export function tidy(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

export function isSameName(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}

const lowestPrice = 5;
const highestPrice = 10_000;

export const wrongPrice = "Whole pesos, 5 to 10,000.";

/** Whole pesos that food around Taft can cost. Forgives "₱1,200". */
export function readPrice(text: string): number | undefined {
  const digits = text.replace(/[₱,\s]/g, "");
  const price = /^\d{1,5}$/.test(digits) ? Number(digits) : 0;
  return price >= lowestPrice && price <= highestPrice ? price : undefined;
}
