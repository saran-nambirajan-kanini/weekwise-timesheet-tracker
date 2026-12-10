
import './ErrorMessage.css';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className="ui-error-message" role="alert">
      <p>{message}</p>

      {onRetry && (
        <button
          type="button"
          className="ui-error-message__retry"
          onClick={onRetry}
        >
          Retry
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
