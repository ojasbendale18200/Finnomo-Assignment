import { EXPENSE_CATEGORIES } from "../../types/expense";
import "./CategoryFilter.scss";

interface CategoryFilterProps {
  value: string;
  onChange: (category: string) => void;
}

/**
 * Category filter — chip/pill selector for filtering expense list.
 * "All" chip clears the filter.
 */
export function CategoryFilter({ value, onChange }: CategoryFilterProps) {
  return (
    <div className="category-filter" id="category-filter" role="group" aria-label="Filter expenses by category">
      <button
        className={`filter-chip ${value === "" ? "active" : ""}`}
        onClick={() => onChange("")}
        aria-pressed={value === ""}
      >
        All
      </button>
      {EXPENSE_CATEGORIES.map((cat) => (
        <button
          key={cat}
          className={`filter-chip ${value === cat ? "active" : ""}`}
          onClick={() => onChange(value === cat ? "" : cat)}
          aria-pressed={value === cat}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
