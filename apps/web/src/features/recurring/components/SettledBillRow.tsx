import type { MonthlyEntryResponse } from '@nestly/shared';
import { billAmountLabel, settledBillSubtitle } from '../lib/bill-labels';
import { BillIdentity } from './BillIdentity';

interface SettledBillRowProps {
  entry: MonthlyEntryResponse;
  today: string;
  onSelect: (entry: MonthlyEntryResponse) => void;
}

export function SettledBillRow({ entry, today, onSelect }: SettledBillRowProps) {
  return (
    <li className="border-b border-divider last:border-b-0">
      <button
        type="button"
        onClick={() => onSelect(entry)}
        className="flex min-h-14 w-full items-center gap-3 py-2 text-left"
      >
        <BillIdentity entry={entry} subtitle={settledBillSubtitle(entry, today)} />
        <span className="flex flex-col items-end gap-0.5">
          <span className="font-display text-[15px] font-semibold tabular-nums">
            {billAmountLabel(entry)}
          </span>
          {entry.kind === 'fixed' && (
            <span className="rounded-[5px] bg-success-soft px-1.5 text-[10px] font-bold text-success uppercase">
              Pago
            </span>
          )}
        </span>
      </button>
    </li>
  );
}
