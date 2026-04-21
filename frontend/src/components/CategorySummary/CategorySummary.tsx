import { paiseToCurrency } from "../../utils/format";
import "./CategorySummary.scss";

interface CategorySummaryProps {
  summary: Record<string, { total: number; count: number }>; // category -> { total paise, count }
  totalAmount: number; // total in paise
}

/**
 * Category spending breakdown card.
 *
 * Displays:
 * - Each category's total, item count, and percentage of overall spending
 * - Animated progress bars for visual comparison
 * - Grand total row at the bottom
 *
 * Only renders when there are expenses to summarize.
 */
export function CategorySummary({ summary, totalAmount }: CategorySummaryProps) {
  const entries = Object.entries(summary).sort(([, a], [, b]) => b.total - a.total);

  if (entries.length === 0) return null;

  const totalCount = entries.reduce((sum, [, v]) => sum + v.count, 0);

  return (
    <div className="category-summary" id="category-summary">
      <h3 className="summary-title">
        <span className="summary-title-icon">📊</span>
        Spending Breakdown
      </h3>

      <div className="summary-list">
        {entries.map(([category, { total, count }]) => {
          const percentage = totalAmount > 0 ? (total / totalAmount) * 100 : 0;
          return (
            <div key={category} className="summary-item">
              <div className="summary-item-header">
                <span className="summary-category">{category}</span>
                <span className="summary-amount">{paiseToCurrency(total)}</span>
              </div>
              <div className="summary-bar-track">
                <div
                  className="summary-bar-fill"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <div className="summary-meta">
                <span className="summary-count">
                  {count} {count === 1 ? "expense" : "expenses"}
                </span>
                <span className="summary-percentage">
                  {percentage.toFixed(1)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Grand total footer */}
      <div className="summary-footer">
        <div className="summary-footer-row">
          <span className="summary-footer-label">Total</span>
          <span className="summary-footer-value">{paiseToCurrency(totalAmount)}</span>
        </div>
        <div className="summary-footer-row summary-footer-secondary">
          <span>{totalCount} expenses</span>
          <span>{entries.length} {entries.length === 1 ? "category" : "categories"}</span>
        </div>
      </div>
    </div>
  );
}
