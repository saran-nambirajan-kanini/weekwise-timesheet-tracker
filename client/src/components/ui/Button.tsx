import type { ReactNode } from 'react';
import './Button.css';
import '../../theme/tokens.css';

interface ButtonProps {
  variant: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  children: ReactNode;
}

function Button({
  variant,
  loading = false,
  disabled = false,
  onClick,
  type = 'button',
  children,
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`ui-button ui-button--${variant}`}
      disabled={disabled || loading}
      onClick={onClick}
      aria-busy={loading}
    >
      {loading && (
        <span className="ui-button__spinner" aria-hidden="true" />
      )}

      {children}
    </button>
  );
}

export default Button;
