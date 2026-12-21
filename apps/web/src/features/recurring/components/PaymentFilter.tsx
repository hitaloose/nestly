import type { PaymentCandidateFilter, YearMonth } from '@nestly/shared';
import { useRef, useState } from 'react';
import { paymentAmountsLabel, paymentPeriodLabel } from '../lib/payment-filter-labels';
import { PaymentFilterForm } from './PaymentFilterForm';

interface PaymentFilterProps {
  filter: PaymentCandidateFilter;
  defaultFilter: PaymentCandidateFilter;
  month: YearMonth;
  onChange: (filter: PaymentCandidateFilter) => void;
}

/** Tells which purchases are listed; opens the fields to look for others. */
export function PaymentFilter({ filter, defaultFilter, month, onChange }: PaymentFilterProps) {
  const [editing, setEditing] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  function apply(changed: PaymentCandidateFilter) {
    onChange(changed);
    setEditing(false);
    // The focused field is about to go away; the sheet needs the focus inside to close on Escape.
    toggleRef.current?.focus();
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-ground px-3 py-2.5">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={editing}
        onClick={() => setEditing(!editing)}
        className="flex min-h-touch items-center justify-between gap-3 text-left"
      >
        <span className="min-w-0 text-[13px] tabular-nums">
          <span className="block font-semibold">{paymentPeriodLabel(filter, month)}</span>
          <span className="block text-muted">{paymentAmountsLabel(filter)}</span>
        </span>
        <span className="text-[13px] font-semibold text-primary">
          {editing ? 'Cancelar' : 'Mudar'}
        </span>
      </button>
      {editing && (
        <PaymentFilterForm applied={filter} onApply={apply} onReset={() => apply(defaultFilter)} />
      )}
    </div>
  );
}
