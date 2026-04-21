import { TableVirtuoso } from 'react-virtuoso';
import { Expense } from "../../types/expense";
import { paiseToCurrency, formatDate } from "../../utils/format";
import "./ExpenseTable.scss";

interface ExpenseTableProps {
  expenses: Expense[];
  loading: boolean;
  sortDirection: "date_asc" | "date_desc";
  onToggleSort: () => void;
}

/**
 * Expense list rendered as a responsive table.
 *
 * Features:
 * - Clickable date column header to toggle sort direction
 * - Category badges with color coding
 * - Amount formatted in INR
 * - Loading skeleton state
 * - Empty state message
 */
export function ExpenseTable({
  expenses,
  loading,
  sortDirection,
  onToggleSort,
}: ExpenseTableProps) {
  if (loading) {
    return (
      <div className="table-container">
        <div className="skeleton-table">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton-row">
              <div className="skeleton-cell skeleton-animate" />
              <div className="skeleton-cell skeleton-animate" />
              <div className="skeleton-cell skeleton-animate" />
              <div className="skeleton-cell skeleton-animate" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="empty-state" role="status" aria-live="polite">
        <div className="empty-state-icon" aria-hidden="true">📋</div>
        <p className="empty-state-title">No expenses found</p>
        <p className="empty-state-text">
          Start tracking your spending by adding an expense above.
        </p>
      </div>
    );
  }

  return (
    <TableVirtuoso
      className="table-container"
      style={{ height: 'calc(100vh - 12rem)' }}
      data={expenses}
      initialItemCount={expenses.length}
      components={{
        Table: (props) => <table className="expense-table" id="expense-table" aria-label="Expenses list" {...props} />,
        TableRow: (props) => <tr className="expense-row" {...props} />
      }}
      fixedHeaderContent={() => (
        <tr>
          <th
            className="sortable-header"
            onClick={onToggleSort}
            id="sort-by-date"
            aria-sort={sortDirection === "date_desc" ? "descending" : "ascending"}
            title="Toggle sort direction"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onToggleSort();
              }
            }}
          >
            Date {sortDirection === "date_desc" ? "↓" : "↑"}
          </th>
          <th>Category</th>
          <th>Description</th>
          <th className="amount-col">Amount</th>
        </tr>
      )}
      itemContent={(_index, expense) => (
        <>
          <td className="date-cell">{formatDate(expense.date)}</td>
          <td>
            <span className={`category-badge category-${getCategoryColor(expense.category)}`}>
              {expense.category}
            </span>
          </td>
          <td className="description-cell">{expense.description}</td>
          <td className="amount-cell">{paiseToCurrency(expense.amount)}</td>
        </>
      )}
    />
  );
}

/**
 * Maps categories to color classes for visual distinction.
 * Using a hash-based approach so new categories get consistent colors.
 */
function getCategoryColor(category: string): string {
  const colors = [
    "blue",
    "purple",
    "green",
    "orange",
    "pink",
    "teal",
    "amber",
    "indigo",
    "rose",
    "cyan",
  ];
  let hash = 0;
  for (let i = 0; i < category.length; i++) {
    hash = category.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}
