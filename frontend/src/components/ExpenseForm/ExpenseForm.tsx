import { useState } from "react";
import { CreateExpensePayload, EXPENSE_CATEGORIES } from "../../types/expense";
import { currencyToPaise, toInputDate } from "../../utils/format";
import "./ExpenseForm.scss";

interface ExpenseFormProps {
  onSubmit: (payload: CreateExpensePayload) => Promise<boolean>;
  isSubmitting: boolean;
}

/**
 * Expense creation form with client-side validation.
 *
 * Key UX decisions:
 * - Submit button is disabled while request is in-flight (prevents double-click)
 * - Amount input accepts rupees (e.g., 125.50) and converts to paise on submit
 * - Form resets only on successful submission
 * - Validation errors show inline
 */
export function ExpenseForm({ onSubmit, isSubmitting }: ExpenseFormProps) {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<string>("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(toInputDate());
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  function validate(): boolean {
    const errors: Record<string, string> = {};

    const numAmount = parseFloat(amount);
    if (!amount || isNaN(numAmount)) {
      errors.amount = "Please enter a valid amount";
    } else if (numAmount <= 0) {
      errors.amount = "Amount must be greater than zero";
    } else if (numAmount > 10000000) {
      errors.amount = "Amount exceeds maximum limit";
    }

    if (!category) {
      errors.category = "Please select a category";
    }

    if (!description.trim()) {
      errors.description = "Description is required";
    }

    if (!date) {
      errors.date = "Date is required";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!validate()) return;

    const payload: CreateExpensePayload = {
      amount: currencyToPaise(amount),
      category,
      description: description.trim(),
      date: new Date(date).toISOString(),
    };

    const success = await onSubmit(payload);

    if (success) {
      // Reset form only on success — don't lose user input on failure
      setAmount("");
      setCategory("");
      setDescription("");
      setDate(toInputDate());
      setValidationErrors({});
    }
  }

  return (
    <form className="expense-form" onSubmit={handleSubmit} noValidate>
      <h2 className="form-title">
        <span className="form-title-icon">+</span>
        Add Expense
      </h2>

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="expense-amount">Amount (₹)</label>
          <div className="input-wrapper">
            <span className="input-prefix">₹</span>
            <input
              id="expense-amount"
              type="number"
              placeholder="0.00"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (validationErrors.amount)
                  setValidationErrors((prev) => ({ ...prev, amount: "" }));
              }}
              disabled={isSubmitting}
              className={validationErrors.amount ? "input-error" : ""}
              aria-invalid={!!validationErrors.amount}
              aria-describedby={validationErrors.amount ? "amount-error" : undefined}
            />
          </div>
          {validationErrors.amount && (
            <span id="amount-error" className="error-text" role="alert">
              {validationErrors.amount}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="expense-category">Category</label>
          <select
            id="expense-category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              if (validationErrors.category)
                setValidationErrors((prev) => ({ ...prev, category: "" }));
            }}
            disabled={isSubmitting}
            className={validationErrors.category ? "input-error" : ""}
            aria-invalid={!!validationErrors.category}
            aria-describedby={validationErrors.category ? "category-error" : undefined}
          >
            <option value="">Select category</option>
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {validationErrors.category && (
            <span id="category-error" className="error-text" role="alert">
              {validationErrors.category}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="expense-description">Description</label>
          <input
            id="expense-description"
            type="text"
            placeholder="e.g., Lunch at cafe"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (validationErrors.description)
                setValidationErrors((prev) => ({
                  ...prev,
                  description: "",
                }));
            }}
            disabled={isSubmitting}
            className={validationErrors.description ? "input-error" : ""}
            aria-invalid={!!validationErrors.description}
            aria-describedby={validationErrors.description ? "description-error" : undefined}
          />
          {validationErrors.description && (
            <span id="description-error" className="error-text" role="alert">
              {validationErrors.description}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="expense-date">Date</label>
          <input
            id="expense-date"
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              if (validationErrors.date)
                setValidationErrors((prev) => ({ ...prev, date: "" }));
            }}
            disabled={isSubmitting}
            className={validationErrors.date ? "input-error" : ""}
            aria-invalid={!!validationErrors.date}
            aria-describedby={validationErrors.date ? "date-error" : undefined}
          />
          {validationErrors.date && (
            <span id="date-error" className="error-text" role="alert">
              {validationErrors.date}
            </span>
          )}
        </div>
      </div>

      <button
        type="submit"
        className="submit-btn"
        disabled={isSubmitting}
        id="submit-expense-btn"
        aria-busy={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <span className="spinner-small" />
            Adding...
          </>
        ) : (
          "Add Expense"
        )}
      </button>
    </form>
  );
}
