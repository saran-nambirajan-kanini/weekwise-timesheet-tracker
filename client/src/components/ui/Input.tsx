import { useId } from 'react';
import type { ChangeEvent } from 'react';
import './Input.css';

interface InputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  error?: string;
  disabled?: boolean;
  placeholder?: string;
}

function Input({
  label,
  value,
  onChange,
  type = 'text',
  error,
  disabled = false,
  placeholder,
}: InputProps) {
  const inputId = useId();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value);
  };

  return (
    <div className="ui-input-field">
      <label htmlFor={inputId}>{label}</label>

      <input
        id={inputId}
        type={type}
        value={value}
        onChange={handleChange}
        disabled={disabled}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : undefined}
      />

      {error && (
        <p id={`${inputId}-error`} className="ui-input-error">
          {error}
        </p>
      )}
    </div>
  );
}

export default Input;
