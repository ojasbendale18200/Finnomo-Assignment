import { ApiResponse, CreateExpensePayload, Expense } from "../types/expense";

/**
 * API client for expense operations.
 *
 * Uses native fetch (no Axios dependency — fewer moving parts).
 * All requests go through the Vite proxy in dev, or the same origin in production.
 */

const API_BASE = "https://finnomo-assignment.onrender.com/expenses";

/**
 * Fetch wrapper with timeout and structured error handling.
 * Timeout prevents hanging requests from blocking the UI indefinitely.
 */
async function apiFetch<T>(
  url: string,
  options: RequestInit = {},
  timeoutMs = 10000
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(
        data.error || "Request failed",
        response.status,
        data.details
      );
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("Request timed out. Please try again.", 408);
    }

    throw new ApiError(
      "Network error. Please check your connection.",
      0
    );
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Custom error class for API errors.
 * Carries status code and validation details for display in the UI.
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public details?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Creates a new expense.
 *
 * @param payload - Expense data (amount in paise)
 * @param idempotencyKey - UUID to prevent duplicate submissions
 */
export async function createExpense(
  payload: CreateExpensePayload,
  idempotencyKey: string
): Promise<ApiResponse<Expense>> {
  return apiFetch<ApiResponse<Expense>>(API_BASE, {
    method: "POST",
    headers: {
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify(payload),
  });
}

/**
 * Fetches all expenses with optional filtering.
 *
 * @param category - Filter by category (optional)
 * @param sort - Sort direction: "date_desc" (default) or "date_asc"
 */
export async function getExpenses(
  category?: string,
  sort: "date_asc" | "date_desc" = "date_desc"
): Promise<ApiResponse<Expense[]>> {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  params.set("sort", sort);

  const queryString = params.toString();
  const url = queryString ? `${API_BASE}?${queryString}` : API_BASE;

  return apiFetch<ApiResponse<Expense[]>>(url);
}
