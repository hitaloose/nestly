import type { MonthlyEntryResponse, YearMonth } from '@nestly/shared';
import { useId, useState, type FormEvent } from 'react';
import { formatMonthName } from '../../../shared/lib/dates';
import { parseMoneyInput } from '../../../shared/lib/money-input';
import { useSettleMonthlyEntry } from '../hooks/useSettleMonthlyEntry';
import { FIELD_CLASS } from './fields';
import { MutationError } from './MutationError';

interface SettleEstimatedFormProps {
  entry: MonthlyEntryResponse;
  month: YearMonth;
}

export function SettleEstimatedForm({ entry, month }: SettleEstimatedFormProps) {
  const id = useId();
  const [amount, setAmount] = useState('');
  const settle = useSettleMonthlyEntry();
  const actualCents = parseMoneyInput(amount);

  function save(event: FormEvent) {
    event.preventDefault();
    if (entry.id && actualCents !== null) {
      settle.mutate({ id: entry.id, actualCents });
    }
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold">
        Valor da conta de {formatMonthName(month)}
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          inputMode="decimal"
          placeholder="R$ 0,00"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          className={`${FIELD_CLASS} min-w-0 flex-1 font-display tabular-nums`}
        />
        <button
          type="submit"
          disabled={actualCents === null || settle.isPending}
          className="h-11 rounded-xl bg-ink px-4 text-sm font-semibold text-white disabled:opacity-50"
        >
          Acertar
        </button>
      </div>
      <p className="text-xs leading-snug text-muted">
        Muda só o lançamento de {formatMonthName(month)}. A média dos próximos meses é recalculada.
      </p>
      <MutationError mutation={settle} />
    </form>
  );
}
