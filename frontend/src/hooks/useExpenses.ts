import { useState, useEffect, useCallback } from "react";
import { Expense, CreateExpensePayload } from "../types/expense";
import * as api from "../api/expenses";
import { ApiError } from "../api/expenses";

/**
 * Custom hook for managing expense state and operations.
 *
 * Centralizes all expense-related state management in one place:
 * - Fetching expenses (with loading/error states)
 * - Creating expenses (with idempotency key generation)
 * - Filtering by category
 * - Sorting by date
 *
 * Design choice: We use "safe updates" — the UI only updates after
 * the server confirms the operation. For a financial app, showing
 * incorrect data (optimistic update that fails) is worse than a
 * brief loading state.
 */
export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [sortDirection, setSortDirection] = useState<"date_asc" | "date_desc">(
    "date_desc"
  );

  /**
   * Fetches expenses from the API with current filter/sort state.
   */
  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.getExpenses(
        categoryFilter || undefined,
        sortDirection
      );
      setExpenses(response.data);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Failed to fetch expenses";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, sortDirection]);

  /**
   * Creates a new expense with idempotency protection.
   *
   * The idempotency key is generated here (not in the component) to ensure
   * each logical submission gets exactly one key, even if the component
   * re-renders during the request.
   */
  const addExpense = useCallback(
    async (payload: CreateExpensePayload): Promise<boolean> => {
      setCreating(true);
      setError(null);
      setSuccessMessage(null);

      // Generate a unique key for this submission.
      // crypto.randomUUID() is available in all modern browsers.
      const idempotencyKey = crypto.randomUUID();

      try {
        await api.createExpense(payload, idempotencyKey);
        // Refetch to get server-confirmed data (safe update pattern)
        await fetchExpenses();
        setSuccessMessage("Expense added successfully!");
        // Auto-dismiss success message after 3 seconds
        setTimeout(() => setSuccessMessage(null), 3000);
        return true;
      } catch (err) {
        const message =
          err instanceof ApiError
            ? err.message
            : "Failed to create expense";
        setError(message);
        return false;
      } finally {
        setCreating(false);
      }
    },
    [fetchExpenses]
  );

  // Initial fetch + refetch when filters change
  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  /**
   * Computed: total amount of currently visible (filtered) expenses.
   * Calculation is in paise — display layer converts to rupees.
   */
  const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  /**
   * Computed: breakdown of spending per category for visible expenses.
   * Includes both total amount and expense count per category.
   */
  const categorySummary = expenses.reduce<
    Record<string, { total: number; count: number }>
  >((acc, exp) => {
    if (!acc[exp.category]) {
      acc[exp.category] = { total: 0, count: 0 };
    }
    acc[exp.category].total += exp.amount;
    acc[exp.category].count += 1;
    return acc;
  }, {});

  return {
    expenses,
    loading,
    creating,
    error,
    successMessage,
    categoryFilter,
    sortDirection,
    totalAmount,
    categorySummary,
    setCategoryFilter,
    setSortDirection,
    addExpense,
    fetchExpenses,
    clearError: () => setError(null),
    clearSuccess: () => setSuccessMessage(null),
  };
}
