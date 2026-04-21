import { useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { paiseToCurrency } from "../../utils/format";
import "./CategorySummary.scss";

const CHART_COLORS = [
  "#60a5fa", // blue
  "#a78bfa", // purple
  "#4ade80", // green
  "#fb923c", // orange
  "#f472b6", // pink
  "#2dd4bf", // teal
  "#fbbf24", // amber
  "#818cf8", // indigo
  "#fb7185", // rose
  "#22d3ee", // cyan
];

// Custom Tooltip for Recharts
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="chart-tooltip">
        <p className="tooltip-category">{data.name}</p>
        <p className="tooltip-amount">{paiseToCurrency(data.value)}</p>
        <p className="tooltip-percentage">{data.percentage.toFixed(1)}%</p>
      </div>
    );
  }
  return null;
};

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
  const [viewMode, setViewMode] = useState<"list" | "chart">("list");

  const entries = Object.entries(summary).sort(([, a], [, b]) => b.total - a.total);

  if (entries.length === 0) return null;

  const totalCount = entries.reduce((sum, [, v]) => sum + v.count, 0);

  // Map to chart format
  const chartData = entries.map(([name, { total }]) => ({
    name,
    value: total,
    percentage: totalAmount > 0 ? (total / totalAmount) * 100 : 0
  }));

  return (
    <div className="category-summary" id="category-summary">
      <div className="summary-header">
        <h3 className="summary-title">
          <span className="summary-title-icon">📊</span>
          Spending Breakdown
        </h3>
        
        <div className="view-toggle" role="group" aria-label="Toggle breakdown view">
          <button 
            className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
            type="button"
            aria-pressed={viewMode === 'list'}
          >
            List
          </button>
          <button 
            className={`toggle-btn ${viewMode === 'chart' ? 'active' : ''}`}
            onClick={() => setViewMode('chart')}
            type="button"
            aria-pressed={viewMode === 'chart'}
          >
            Chart
          </button>
        </div>
      </div>

      {viewMode === "list" ? (
        <div className="summary-list">
          {entries.map(([category, { total, count }]) => {
            const percentage = totalAmount > 0 ? (total / totalAmount) * 100 : 0;
            return (
              <div key={category} className="summary-item">
                <div className="summary-item-header" aria-label={`${category}: ${paiseToCurrency(total)}`}>
                  <span className="summary-category">{category}</span>
                  <span className="summary-amount">{paiseToCurrency(total)}</span>
                </div>
                <div className="summary-bar-track" aria-hidden="true">
                  <div
                    className="summary-bar-fill"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <div className="summary-meta" aria-label={`${count} expenses, ${percentage.toFixed(1)} percent`}>
                  <span className="summary-count" aria-hidden="true">
                    {count} {count === 1 ? "expense" : "expenses"}
                  </span>
                  <span className="summary-percentage" aria-hidden="true">
                    {percentage.toFixed(1)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={4}
                dataKey="value"
                stroke="none"
              >
                {chartData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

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
