import { useId, type InputHTMLAttributes } from 'react';
import { FIELD_CLASS, LABEL_CLASS } from './fields';

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'id'> {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function TextField({
  label,
  value,
  onChange,
  className = '',
  ...inputProps
}: TextFieldProps) {
  const id = useId();
  return (
    <div className={LABEL_CLASS}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${FIELD_CLASS} ${className}`}
        {...inputProps}
      />
    </div>
  );
}
