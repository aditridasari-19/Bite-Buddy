import React from 'react';
import { NetworkErrorIllustration } from './FoodDoodles';

// Friendly reusable error display.
// - Inline mode (default): compact rounded alert for form validation errors.
// - Card mode (fullCard={true} or onRetry provided): cute illustration + Retry button.
function ErrorMessage({ message, onRetry, fullCard = false }) {
  if (!message) return null;

  if (fullCard || onRetry) {
    return (
      <div className="bb-error-card" role="alert">
        <NetworkErrorIllustration size={140} />
        <h3>Oops, kitchen hiccup!</h3>
        <p>{message}</p>
        {onRetry && (
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            Try Again
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="alert-error" role="alert">
      {message}
    </div>
  );
}

export default ErrorMessage;
