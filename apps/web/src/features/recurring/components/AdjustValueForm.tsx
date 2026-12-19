import { formatMoney, YearMonth, type RecurringExpenseResponse } from '@nestly/shared';
import { useState, type FormEvent } from 'react';
import { parseMoneyInput } from '../../../shared/lib/money-input';
import { FormError } from '../../categories/components/FormError';
import { useAdjustRecurringValue } from '../hooks/useAdjustRecurringValue';
import { adjustmentMonthOptions } from '../lib/month-options';
import { recurringErrorMessage } from '../lib/recurring-error-message';
import { monthLabel, percentChangeLabel } from '../lib/recurring-labels';
import { valueInForceAt } from '../lib/value-in-force';
import { PRIMARY_BUTTON_CLASS, SECTION_TITLE_CLASS } from './fields';
import { MonthSelect } from './MonthSelect';
import { TextField } from './TextField';

interface AdjustValueFormProps {
  expense: RecurringExpenseResponse;
  currentMonth: YearMonth;
}

export function AdjustValueForm({ expense, currentMonth }: AdjustValueFormProps) {
  const months = adjustmentMonthOptions(expense, currentMonth);
  const [amount, setAmount] = useState('');
  const [effectiveFrom, setEffectiveFrom] = useState(months[0]?.toString() ?? '');
  const adjustValue = useAdjustRecurringValue();
  const amountCents = parseMoneyInput(amount);

  if (months.length === 0) {
    return null;
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!amountCents) {
      return;
    }
    adjustValue.mutate(
      { id: expense.id, amountCents, effectiveFrom },
      { onSuccess: () => setAmount('') },
    );
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-3 rounded-card bg-ground p-3.5">
      <h3 className={`${SECTION_TITLE_CLASS} text-ink`}>Novo reajuste</h3>
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="Novo valor"
          inputMode="decimal"
          placeholder="R$ 0,00"
          className="font-display tabular-nums"
          value={amount}
          onChange={setAmount}
        />
        <MonthSelect
          label="Vale a partir de"
          value={effectiveFrom}
          months={months}
          onChange={setEffectiveFrom}
        />
      </div>
      {amountCents ? (
        <AdjustmentPreview
          expense={expense}
          effectiveFrom={YearMonth.parse(effectiveFrom)}
          amountCents={amountCents}
        />
      ) : null}
      <FormError message={adjustValue.isError ? recurringErrorMessage(adjustValue.error) : null} />
      <button
        type="submit"
        disabled={!amountCents || adjustValue.isPending}
        className={PRIMARY_BUTTON_CLASS}
      >
        Salvar reajuste
      </button>
    </form>
  );
}

interface AdjustmentPreviewProps {
  expense: RecurringExpenseResponse;
  effectiveFrom: YearMonth;
  amountCents: number;
}

function AdjustmentPreview({ expense, effectiveFrom, amountCents }: AdjustmentPreviewProps) {
  const lastUnchanged = effectiveFrom.previous();
  const previousCents = valueInForceAt(expense, lastUnchanged);
  return (
    <div className="flex flex-col gap-1.5 text-[13px] leading-snug">
      <p>
        Até <b>{monthLabel(lastUnchanged.toString())}</b> nada muda: os meses continuam com{' '}
        {formatMoney(previousCents)}.
      </p>
      <p>
        De <b>{monthLabel(effectiveFrom.toString())}</b> em diante, entra {formatMoney(amountCents)}{' '}
        ({percentChangeLabel(previousCents, amountCents)}).
      </p>
    </div>
  );
}
