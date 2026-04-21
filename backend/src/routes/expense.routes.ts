import { Router, Request, Response, NextFunction } from "express";
import { idempotencyMiddleware } from "../middleware/idempotency";
import {
  validateRequest,
  createExpenseSchema,
} from "../middleware/validateRequest";
import * as expenseService from "../services/expense.service";

const router = Router();

/**
 * POST /expenses
 *
 * Creates a new expense. Protected by:
 * 1. Idempotency middleware — prevents duplicate records on retries
 * 2. Validation middleware — ensures data integrity via Zod schema
 */
router.post(
  "/",
  idempotencyMiddleware,
  validateRequest(createExpenseSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const expense = await expenseService.createExpense(req.body);

      res.status(201).json({
        success: true,
        data: expense,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /expenses
 *
 * Returns all expenses with optional filtering and sorting.
 *
 * Query params:
 *   - category: string — filter by category (case-insensitive)
 *   - sort: "date_asc" | "date_desc" — sort direction (default: date_desc)
 */
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, sort } = req.query;

    const expenses = await expenseService.getExpenses({
      category: category as string | undefined,
      sortBy: sort === "date_asc" ? "date_asc" : "date_desc",
    });

    res.json({
      success: true,
      data: expenses,
      count: expenses.length,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
