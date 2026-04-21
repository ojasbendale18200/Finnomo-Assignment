import { useExpenses } from "./hooks/useExpenses";
import { ExpenseForm } from "./components/ExpenseForm";
import { ExpenseTable } from "./components/ExpenseTable";
import { CategoryFilter } from "./components/CategoryFilter";
import { CategorySummary } from "./components/CategorySummary";
import { paiseToCurrency } from "./utils/format";
import "./App.scss";

/**
 * Main application component.
 *
 * Layout:
 * - Header with title and total
 * - Two-column layout on desktop: Form + Summary (left), Table (right)
 * - Stacks vertically on mobile
 *
 * Error/Loading states:
 * - Full skeleton loading on initial fetch
 * - Error banner with dismiss button
 * - Success toast on expense creation (auto-dismiss 3s)
 * - Submit button disabled during creation
 */
function App() {
  const {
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
    clearError,
    clearSuccess,
  } = useExpenses();

  return (
    <div className="app">
      {/* Background gradient circles */}
      <div className="bg-decoration bg-decoration-1" />
      <div className="bg-decoration bg-decoration-2" />

      <header className="app-header">
        <div className="header-content">
          <div>
            <h1 className="app-title">
              <span className="title-icon">💰</span>
              Expense Tracker
            </h1>
            <p className="app-subtitle">Track your spending with precision</p>
          </div>
          <div className="total-card" id="total-display">
            <span className="total-label">Total Spending</span>
            <span className="total-amount">{paiseToCurrency(totalAmount)}</span>
            <span className="total-count">{expenses.length} expenses</span>
          </div>
        </div>
      </header>

      {/* Error banner */}
      {error && (
        <div className="error-banner" role="alert" aria-live="assertive">
          <span className="error-icon">⚠️</span>
          <span>{error}</span>
          <button className="error-dismiss" onClick={clearError} aria-label="Dismiss error">
            ✕
          </button>
        </div>
      )}

      {/* Success toast — auto-dismisses after 3s */}
      {successMessage && (
        <div className="success-banner" role="status" aria-live="polite">
          <span className="success-icon">✨</span>
          <span>{successMessage}</span>
          <button className="success-dismiss" onClick={clearSuccess} aria-label="Dismiss success message">
            ✕
          </button>
        </div>
      )}

      <main className="app-main" role="main">
        <div className="sidebar">
          <ExpenseForm onSubmit={addExpense} isSubmitting={creating} />
          <CategorySummary
            summary={categorySummary}
            totalAmount={totalAmount}
          />
        </div>

        <section className="content">
          <div className="content-header">
            <h2 className="content-title">Expenses</h2>
            <CategoryFilter
              value={categoryFilter}
              onChange={setCategoryFilter}
            />
          </div>
          <ExpenseTable
            expenses={expenses}
            loading={loading}
            sortDirection={sortDirection}
            onToggleSort={() =>
              setSortDirection((prev) =>
                prev === "date_desc" ? "date_asc" : "date_desc"
              )
            }
          />
        </section>
      </main>
    </div>
  );
}

export default App;
