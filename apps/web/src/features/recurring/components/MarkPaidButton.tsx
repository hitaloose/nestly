import type { MonthlyEntryResponse } from '@nestly/shared';
import { useSettleMonthlyEntry } from '../hooks/useSettleMonthlyEntry';
import { MutationError } from './MutationError';

export function MarkPaidButton({ entry }: { entry: MonthlyEntryResponse }) {
  const settle = useSettleMonthlyEntry();
  return (
    <>
      <button
        type="button"
        disabled={settle.isPending || !entry.id}
        onClick={() => entry.id && settle.mutate({ id: entry.id })}
        className="h-11 rounded-xl bg-ink text-sm font-semibold text-white disabled:opacity-50"
      >
        Marcar como pago
      </button>
      <MutationError mutation={settle} />
    </>
  );
}
