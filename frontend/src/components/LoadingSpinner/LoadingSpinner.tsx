/**
 * Reusable loading spinner component.
 */
import "./LoadingSpinner.scss";
export function LoadingSpinner() {
  return (
    <div className="loading-container">
      <div className="loading-spinner" />
      <p className="loading-text">Loading expenses...</p>
    </div>
  );
}
