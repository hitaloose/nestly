import type { MonthlyEntryResponse, YearMonth } from '@nestly/shared';
import { useState, type FormEvent } from 'react';
import { formatMonthName } from '../../../shared/lib/dates';
import { formatMoneyInput, parseMoneyInput } from '../../../shared/lib/money-input';
import { BottomSheet } from '../../../shared/ui/BottomSheet';
import { useReopenMonthlyEntry } from '../hooks/useReopenMonthlyEntry';
import { useSettleMonthlyEntry } from '../hooks/useSettleMonthlyEntry';
import { PRIMARY_BUTTON_CLASS } from './fields';
import { MutationError } from './MutationError';
import { TextField } from './TextField';

interface SettledBillSheetProps {
  entry: MonthlyEntryResponse;
  month: YearMonth;
  onClose: () => void;
}

export function SettledBillSheet({ entry, month, onClose }: SettledBillSheetProps) {
  const reopen = useReopenMonthlyEntry();
  const isEstimated = entry.kind === 'estimated';

  return (
    <BottomSheet open title={`${entry.name} · ${formatMonthName(month)}`} onClose={onClose}>
      {isEstimated && <ChangeActualForm entry={entry} onDone={onClose} />}
      <button
        type="button"
        disabled={reopen.isPending}
        onClick={() => entry.id && reopen.mutate(entry.id, { onSuccess: onClose })}
        className="h-11 rounded-xl border border-border text-sm font-semibold text-danger"
      >
        {isEstimated ? 'Desfazer acerto' : 'Desfazer pagamento'}
      </button>
      <MutationError mutation={reopen} />
    </BottomSheet>
  );
}

function ChangeActualForm({ entry, onDone }: { entry: MonthlyEntryResponse; onDone: () => void }) {
  const [amount, setAmount] = useState(formatMoneyInput(entry.actualCents ?? entry.expectedCents));
  const settle = useSettleMonthlyEntry();
  const actualCents = parseMoneyInput(amount);

  function save(event: FormEvent) {
    event.preventDefault();
    if (entry.id && actualCents !== null) {
      settle.mutate({ id: entry.id, actualCents }, { onSuccess: onDone });
    }
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-3">
      <TextField
        label="Valor da conta"
        inputMode="decimal"
        className="font-display tabular-nums"
        value={amount}
        onChange={setAmount}
      />
      <MutationError mutation={settle} />
      <button
        type="submit"
        disabled={actualCents === null || settle.isPending}
        className={PRIMARY_BUTTON_CLASS}
      >
        Salvar valor
      </button>
    </form>
  );
}
