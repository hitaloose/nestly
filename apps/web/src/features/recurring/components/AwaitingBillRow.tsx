import type { MonthlyEntryResponse } from '@nestly/shared';
import { billAmountLabel, openBillSubtitle } from '../lib/bill-labels';
import { BillIdentity } from './BillIdentity';

interface AwaitingBillRowProps {
  entry: MonthlyEntryResponse;
  today: string;
  onSelect: (entry: MonthlyEntryResponse) => void;
}

/** A bill the card is still to charge; tapping it links a purchase by hand. */
export function AwaitingBillRow({ entry, today, onSelect }: AwaitingBillRowProps) {
  return (
    <li className="border-b border-divider last:border-b-0">
      <button
        type="button"
        onClick={() => onSelect(entry)}
        className="flex min-h-14 w-full items-center gap-3 py-2 text-left"
      >
        <BillIdentity entry={entry} subtitle={openBillSubtitle(entry, today)} />
        <span className="font-display text-[15px] font-semibold whitespace-nowrap text-muted tabular-nums">
          {billAmountLabel(entry)}
        </span>
      </button>
    </li>
  );
}
