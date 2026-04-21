/**
 * Expense entity as returned by the API.
 * `amount` is in paise (smallest currency unit) to avoid floating-point issues.
 */
export interface Expense {
  id: string;
  _id: string;
  amount: number; // paise
  category: string;
  description: string;
  date: string; // ISO 8601
  created_at: string;
}

/**
 * Payload for creating a new expense.
 * `amount` must be a positive integer (in paise).
 */
export interface CreateExpensePayload {
  amount: number; // paise
  category: string;
  description: string;
  date: string; // ISO 8601
}

/**
 * API response wrapper used by all endpoints.
 */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  count?: number;
  error?: string;
  details?: Array<{ field: string; message: string }>;
}

/**
 * Predefined expense categories.
 * Using a fixed list ensures consistency in filtering and reporting.
 */
export const EXPENSE_CATEGORIES = [
  "Food & Dining",
  "Transportation",
  "Utilities",
  "Entertainment",
  "Shopping",
  "Healthcare",
  "Education",
  "Rent",
  "Travel",
  "Other",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
