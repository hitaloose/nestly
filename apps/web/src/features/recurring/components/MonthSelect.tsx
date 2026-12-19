import type { YearMonth } from '@nestly/shared';
import { useId } from 'react';
import { formatMonthLabel } from '../../../shared/lib/dates';
import { FIELD_CLASS, LABEL_CLASS } from './fields';

interface MonthSelectProps {
  label: string;
  value: string;
  months: readonly YearMonth[];
  onChange: (month: string) => void;
  /** Adds a first option with an empty value, such as "Sem data". */
  emptyLabel?: string;
}

export function MonthSelect({ label, value, months, onChange, emptyLabel }: MonthSelectProps) {
  const id = useId();
  return (
    <div className={LABEL_CLASS}>
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={FIELD_CLASS}
      >
        {emptyLabel !== undefined && <option value="">{emptyLabel}</option>}
        {months.map((month) => (
          <option key={month.toString()} value={month.toString()}>
            {formatMonthLabel(month)}
          </option>
        ))}
      </select>
    </div>
  );
}
