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

export function formatPrice(price: string): string {
  if (!price) return "Price on request";
  return /^\d/.test(price) ? `₹${price}` : price;
}
