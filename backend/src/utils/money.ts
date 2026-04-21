/**
 * Money utility functions.
 *
 * All monetary values in this system are stored as integers in the
 * smallest currency unit (paise for INR, cents for USD).
 * This eliminates floating-point precision issues entirely.
 */

/**
 * Validates that a value is a safe paise amount (positive integer).
 */
export function isValidPaiseAmount(amount: number): boolean {
  return Number.isInteger(amount) && amount > 0 && amount <= Number.MAX_SAFE_INTEGER;
}
