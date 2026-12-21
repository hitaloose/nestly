import type { PaymentCandidateFilter } from '@nestly/shared';
import type { FormEvent, ReactNode } from 'react';
import { FormError } from '../../categories/components/FormError';
import { usePaymentFilterForm } from '../hooks/usePaymentFilterForm';
import { PRIMARY_BUTTON_CLASS } from './fields';
import { TextField } from './TextField';

// Without appearance-none, iOS draws the date wider than its column.
const DATE_CLASS = 'min-w-0 appearance-none';
const AMOUNT_CLASS = 'font-display tabular-nums';
const NO_LIMIT = 'Sem limite';

interface PaymentFilterFormProps {
  applied: PaymentCandidateFilter;
  onApply: (filter: PaymentCandidateFilter) => void;
  onReset: () => void;
}

export function PaymentFilterForm({ applied, onApply, onReset }: PaymentFilterFormProps) {
  const { draft, change, error, filter } = usePaymentFilterForm(applied);

  function search(event: FormEvent) {
    event.preventDefault();
    if (filter) {
      onApply(filter);
    }
  }

  return (
    <form onSubmit={search} className="flex flex-col gap-3">
      <FieldPair legend="Período">
        <TextField
          label="De"
          aria-label="De (data)"
          type="date"
          className={DATE_CLASS}
          value={draft.from}
          onChange={change('from')}
        />
        <TextField
          label="Até"
          aria-label="Até (data)"
          type="date"
          className={DATE_CLASS}
          value={draft.to}
          onChange={change('to')}
        />
      </FieldPair>
      <FieldPair legend="Valor">
        <TextField
          label="De"
          aria-label="De (valor)"
          inputMode="decimal"
          placeholder={NO_LIMIT}
          className={AMOUNT_CLASS}
          value={draft.min}
          onChange={change('min')}
        />
        <TextField
          label="Até"
          aria-label="Até (valor)"
          inputMode="decimal"
          placeholder={NO_LIMIT}
          className={AMOUNT_CLASS}
          value={draft.max}
          onChange={change('max')}
        />
      </FieldPair>
      <FormError message={error} />
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onReset}
          className="h-12 rounded-[14px] border border-border text-sm font-semibold text-primary"
        >
          Voltar ao padrão
        </button>
        <button type="submit" disabled={filter === null} className={PRIMARY_BUTTON_CLASS}>
          Buscar
        </button>
      </div>
    </form>
  );
}

function FieldPair({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 text-xs font-semibold text-muted">{legend}</legend>
      <div className="grid grid-cols-2 gap-2">{children}</div>
    </fieldset>
  );
}
