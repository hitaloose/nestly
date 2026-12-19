import { formatMoney, type MonthlyEntryListResponse } from '@nestly/shared';
import { billsCountLabel } from '../lib/bill-labels';

export function BillsSummary({ month }: { month: MonthlyEntryListResponse }) {
  return (
    <p className="text-[13px] text-muted">
      <span className="font-display text-[15px] font-semibold text-ink tabular-nums">
        {formatMoney(month.totalCents)}
      </span>{' '}
      {billsCountLabel(month)}
    </p>
  );
}
