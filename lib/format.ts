import type { PropertyStatus } from "./data";

export const STATUS_LABELS: Record<PropertyStatus, string> = {
  Buy: "For Sale",
  Rent: "For Rent",
  Land: "Land",
};

/** "LAND FOR SALE IN NISHAAT" → "Land for Sale in Nishaat" */
export function titleCase(text: string): string {
  return text
    .split(/\s+/)
    .map((word, i) => {
      const lower = word.toLowerCase();
      if (i > 0 && ["for", "in", "near", "of", "on"].includes(lower)) return lower;
      // No vowels means an abbreviation, such as HMT
      if (!/[aeiouy]/.test(lower)) return word;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

const groupDigits = (text: string) =>
  text.replace(/\d{4,}/g, (n) => Number(n).toLocaleString("en-IN"));

/** "4.35 CR" → "₹4.35 Cr", "90000 PM" → "₹90,000 / month" */
export function formatPrice(price: string): string {
  if (!price) return "Price on request";
  const text = groupDigits(price)
    .replace(/\bCR\b/i, "Cr")
    .replace(/\bLAKH/i, "Lakh")
    .replace(/\s*\bPM\b/i, " / month");
  return /^\d/.test(text) ? `₹${text}` : text;
}

/** "2500 SQFT" → "2,500 sq ft" */
export function formatArea(area: string): string {
  return groupDigits(area).replace(/\s*sq\.?\s*ft\b/i, " sq ft");
}
