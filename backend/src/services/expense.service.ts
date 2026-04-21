import { Expense, IExpense } from "../models/expense.model";
import { CreateExpenseInput } from "../middleware/validateRequest";

/**
 * Expense service — encapsulates all business logic.
 *
 * Keeping logic out of route handlers makes it:
 * - Testable (can unit test without Express)
 * - Reusable (e.g., if we add a CLI or GraphQL layer)
 * - Clean (routes only handle HTTP concerns)
 */

interface GetExpensesOptions {
  category?: string;
  sortBy?: "date_asc" | "date_desc";
}

/**
 * Creates a new expense record.
 * Amount is expected to already be in paise (validated by middleware).
 */
export async function createExpense(data: CreateExpenseInput): Promise<IExpense> {
  const expense = new Expense({
    amount: data.amount,
    category: data.category,
    description: data.description,
    date: new Date(data.date),
  });

  return expense.save();
}

/**
 * Retrieves expenses with optional filtering and sorting.
 *
 * Default sort: newest first (date descending) — most intuitive for users.
 */
export async function getExpenses(options: GetExpensesOptions = {}): Promise<IExpense[]> {
  const { category, sortBy = "date_desc" } = options;

  // Build filter query dynamically
  const filter: Record<string, unknown> = {};
  if (category) {
    // Case-insensitive category match for better UX
    filter.category = new RegExp(`^${escapeRegex(category)}$`, "i");
  }

  // Determine sort direction
  const sortDirection = sortBy === "date_asc" ? 1 : -1;

  return Expense.find(filter).sort({ date: sortDirection }).exec();
}

/**
 * Escapes special regex characters in user input to prevent ReDoS attacks.
 */
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
