import type { MonthlyEntryResponse, YearMonth } from '@nestly/shared';
import { useId } from 'react';
import { billAmountLabel, openBillSubtitle } from '../lib/bill-labels';
import { BillIdentity } from './BillIdentity';
import { MarkPaidButton } from './MarkPaidButton';
import { SettleEstimatedForm } from './SettleEstimatedForm';

interface OpenBillCardProps {
  entry: MonthlyEntryResponse;
  month: YearMonth;
  today: string;
}

export function OpenBillCard({ entry, month, today }: OpenBillCardProps) {
  const nameId = useId();
  return (
    <li
      aria-labelledby={nameId}
      className="flex flex-col gap-2.5 rounded-card border border-[#F0C8AE] bg-[#FFF8F3] px-3.5 py-3"
    >
      <div className="flex items-center gap-3">
        <BillIdentity
          entry={entry}
          nameId={nameId}
          subtitle={openBillSubtitle(entry, today)}
          subtitleClassName="font-semibold text-danger"
        />
        <span className="font-display text-[15px] font-semibold whitespace-nowrap tabular-nums">
          {billAmountLabel(entry)}
        </span>
      </div>
      {entry.kind === 'estimated' ? (
        <SettleEstimatedForm entry={entry} month={month} />
      ) : (
        <MarkPaidButton entry={entry} />
      )}
    </li>
  );
}
