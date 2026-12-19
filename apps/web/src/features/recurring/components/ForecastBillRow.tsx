import type { MonthlyEntryResponse } from '@nestly/shared';
import { billAmountLabel, openBillSubtitle } from '../lib/bill-labels';
import { BillIdentity } from './BillIdentity';

export function ForecastBillRow({ entry, today }: { entry: MonthlyEntryResponse; today: string }) {
  return (
    <li className="flex min-h-14 items-center gap-3 border-b border-divider py-2 last:border-b-0">
      <BillIdentity entry={entry} subtitle={openBillSubtitle(entry, today)} />
      <span className="font-display text-[15px] font-semibold tabular-nums">
        {billAmountLabel(entry)}
      </span>
    </li>
  );
}
