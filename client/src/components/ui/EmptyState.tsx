
import './EmptyState.css';

interface EmptyStateProps {
  title: string;
  message: string;
  action?:
    | {
        label: string;
        onClick: () => void;
        href?: never;
      }
    | {
        label: string;
        href: string;
        onClick?: never;
      };
}

function EmptyState({ title, message, action }: EmptyStateProps) {
  return (
    <div className="ui-empty-state">
      <h2>{title}</h2>

      <p>{message}</p>

      {action && (
        action.href ? (
          <a className="ui-empty-state__action" href={action.href}>
            {action.label}
          </a>
        ) : (
          <button
            className="ui-empty-state__action"
            type="button"
            onClick={action.onClick}
          >
            {action.label}
          </button>
        )
      )}
    </div>
  );
}

export default EmptyState;
