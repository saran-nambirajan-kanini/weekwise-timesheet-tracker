import './Spinner.css';

interface SpinnerProps {
  size?: 'small' | 'medium';
}

function Spinner({ size = 'medium' }: SpinnerProps) {
  return (
    <span
      className={`ui-spinner ui-spinner--${size}`}
      role="status"
    >
      <span className="ui-spinner__visual" aria-hidden="true" />

      <span className="ui-spinner__sr-only">
        Loading...
      </span>
    </span>
  );
}

export default Spinner;
