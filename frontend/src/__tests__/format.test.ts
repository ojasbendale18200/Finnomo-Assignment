import { paiseToCurrency, currencyToPaise, formatDate, toInputDate } from "../utils/format";

/**
 * Unit tests for currency and date formatting utilities.
 *
 * These are critical because they sit at the boundary between
 * internal paise integers and user-facing rupee strings.
 * A bug here would show incorrect amounts to users.
 */
describe("paiseToCurrency", () => {
  it("should convert paise to formatted INR string", () => {
    // Basic conversions
    expect(paiseToCurrency(12550)).toBe("₹125.50");
    expect(paiseToCurrency(100)).toBe("₹1.00");
    expect(paiseToCurrency(1)).toBe("₹0.01");
  });

  it("should handle zero", () => {
    expect(paiseToCurrency(0)).toBe("₹0.00");
  });

  it("should format large amounts with Indian numbering", () => {
    // INR uses lakh/crore grouping: 1,00,000
    const result = paiseToCurrency(10000000); // 1 lakh rupees
    expect(result).toContain("1,00,000");
  });

  it("should always show exactly 2 decimal places", () => {
    expect(paiseToCurrency(500)).toBe("₹5.00");   // not "₹5"
    expect(paiseToCurrency(1050)).toBe("₹10.50");  // not "₹10.5"
  });
});

describe("currencyToPaise", () => {
  it("should convert rupee string to paise integer", () => {
    expect(currencyToPaise("125.50")).toBe(12550);
    expect(currencyToPaise("1.00")).toBe(100);
    expect(currencyToPaise("0.01")).toBe(1);
  });

  it("should handle number input", () => {
    expect(currencyToPaise(125.50)).toBe(12550);
    expect(currencyToPaise(1)).toBe(100);
  });

  it("should handle the classic 0.1 + 0.2 floating point issue", () => {
    // Math.round ensures we get 30, not 30.000000000000004
    const result = currencyToPaise(0.1 + 0.2);
    expect(result).toBe(30);
  });

  it("should return 0 for NaN input", () => {
    expect(currencyToPaise("abc")).toBe(0);
    expect(currencyToPaise("")).toBe(0);
  });

  it("should handle whole numbers without decimals", () => {
    expect(currencyToPaise("500")).toBe(50000);
    expect(currencyToPaise(500)).toBe(50000);
  });
});

describe("formatDate", () => {
  it("should format ISO date to 'DD Mon YYYY' format", () => {
    const result = formatDate("2024-01-15T00:00:00.000Z");
    expect(result).toContain("15");
    expect(result).toContain("Jan");
    expect(result).toContain("2024");
  });
});

describe("toInputDate", () => {
  it("should return YYYY-MM-DD format", () => {
    const result = toInputDate("2024-01-15T10:30:00.000Z");
    expect(result).toBe("2024-01-15");
  });

  it("should return today's date when no argument given", () => {
    const result = toInputDate();
    // Should match YYYY-MM-DD pattern
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
