import { Request, Response, NextFunction } from "express";
import { z, ZodSchema } from "zod";

/**
 * Zod-based request body validation middleware.
 *
 * Using Zod over Joi because:
 * - First-class TypeScript support (infers types from schema)
 * - Smaller bundle size
 * - More modern API
 */
export function validateRequest(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.errors.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      }));

      res.status(400).json({
        error: "Validation failed",
        details: errors,
      });
      return;
    }

    // Replace req.body with parsed/transformed data
    req.body = result.data;
    next();
  };
}

/**
 * Validation schema for creating an expense.
 *
 * amount: Must be a positive integer (paise — smallest currency unit).
 * category: Non-empty string.
 * description: Non-empty string.
 * date: Valid ISO 8601 date string.
 */
export const createExpenseSchema = z.object({
  amount: z
    .number({
      required_error: "Amount is required",
      invalid_type_error: "Amount must be a number",
    })
    .int("Amount must be an integer (in paise)")
    .positive("Amount must be positive"),

  category: z
    .string({
      required_error: "Category is required",
    })
    .min(1, "Category cannot be empty")
    .trim(),

  description: z
    .string({
      required_error: "Description is required",
    })
    .min(1, "Description cannot be empty")
    .trim(),

  date: z
    .string({
      required_error: "Date is required",
    })
    .refine(
      (val) => !isNaN(Date.parse(val)),
      "Date must be a valid ISO 8601 date string"
    ),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
