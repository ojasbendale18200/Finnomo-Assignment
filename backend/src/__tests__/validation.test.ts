import { createExpenseSchema } from "../middleware/validateRequest";
import { isValidPaiseAmount } from "../utils/money";

/**
 * Unit tests for expense validation and money utilities.
 *
 * These test the Zod schema and money helpers in isolation —
 * no database or Express needed.
 */
describe("createExpenseSchema", () => {
  const validPayload = {
    amount: 12550,
    category: "Food & Dining",
    description: "Lunch at cafe",
    date: "2024-01-15T00:00:00.000Z",
  };

  // --- Happy path ---

  it("should accept a valid expense payload", () => {
    const result = createExpenseSchema.safeParse(validPayload);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.amount).toBe(12550);
      expect(result.data.category).toBe("Food & Dining");
    }
  });

  it("should trim whitespace from category and description", () => {
    const result = createExpenseSchema.safeParse({
      ...validPayload,
      category: "  Food & Dining  ",
      description: "  Lunch  ",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.category).toBe("Food & Dining");
      expect(result.data.description).toBe("Lunch");
    }
  });

  // --- Amount validation ---

  it("should reject negative amounts", () => {
    const result = createExpenseSchema.safeParse({
      ...validPayload,
      amount: -100,
    });
    expect(result.success).toBe(false);
  });

  it("should reject zero amount", () => {
    const result = createExpenseSchema.safeParse({
      ...validPayload,
      amount: 0,
    });
    expect(result.success).toBe(false);
  });

  it("should reject non-integer amounts (floating point)", () => {
    const result = createExpenseSchema.safeParse({
      ...validPayload,
      amount: 125.5, // paise must be integers
    });
    expect(result.success).toBe(false);
  });

  it("should reject string amounts", () => {
    const result = createExpenseSchema.safeParse({
      ...validPayload,
      amount: "12550",
    });
    expect(result.success).toBe(false);
  });

  // --- Required fields ---

  it("should reject missing category", () => {
    const { category, ...rest } = validPayload;
    const result = createExpenseSchema.safeParse(rest);
    expect(result.success).toBe(false);
  });

  it("should reject empty description", () => {
    const result = createExpenseSchema.safeParse({
      ...validPayload,
      description: "",
    });
    expect(result.success).toBe(false);
  });

  // --- Date validation ---

  it("should reject invalid date strings", () => {
    const result = createExpenseSchema.safeParse({
      ...validPayload,
      date: "not-a-date",
    });
    expect(result.success).toBe(false);
  });

  it("should accept valid ISO date strings", () => {
    const result = createExpenseSchema.safeParse({
      ...validPayload,
      date: "2024-12-31",
    });
    expect(result.success).toBe(true);
  });
});

describe("isValidPaiseAmount", () => {
  it("should return true for positive integers", () => {
    expect(isValidPaiseAmount(1)).toBe(true);
    expect(isValidPaiseAmount(100)).toBe(true);
    expect(isValidPaiseAmount(9999999)).toBe(true);
  });

  it("should return false for zero", () => {
    expect(isValidPaiseAmount(0)).toBe(false);
  });

  it("should return false for negative numbers", () => {
    expect(isValidPaiseAmount(-1)).toBe(false);
    expect(isValidPaiseAmount(-100)).toBe(false);
  });

  it("should return false for non-integers", () => {
    expect(isValidPaiseAmount(1.5)).toBe(false);
    expect(isValidPaiseAmount(0.1)).toBe(false);
  });
});
