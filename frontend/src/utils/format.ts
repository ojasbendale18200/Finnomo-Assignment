/**
 * Currency formatting utilities.
 *
 * All monetary values are stored as integers in paise (1 INR = 100 paise).
 * These helpers safely convert between user-facing rupee strings and paise integers.
 */

/**
 * Converts paise (integer) to a formatted currency string.
 * Example: 12550 → "₹125.50"
 */
export function paiseToCurrency(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}

/**
 * Converts a rupee amount (string or number) to paise (integer).
 * Uses Math.round to handle floating-point edge cases during conversion.
 * Example: "125.50" → 12550
 */
export function currencyToPaise(rupees: string | number): number {
  const amount = typeof rupees === "string" ? parseFloat(rupees) : rupees;
  if (isNaN(amount)) return 0;
  return Math.round(amount * 100);
}

/**
 * Formats an ISO date string to a human-readable format.
 * Example: "2024-01-15T00:00:00Z" → "15 Jan 2024"
 */
export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Formats an ISO date string for the HTML date input (YYYY-MM-DD).
 */
export function toInputDate(isoDate?: string): string {
  const date = isoDate ? new Date(isoDate) : new Date();
  return date.toISOString().split("T")[0];
}
