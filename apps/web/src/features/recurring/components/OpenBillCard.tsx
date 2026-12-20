import type { MonthlyEntryResponse, YearMonth } from '@nestly/shared';
import { useId, useState } from 'react';
import { billAmountLabel, openBillSubtitle } from '../lib/bill-labels';
import { BillIdentity } from './BillIdentity';
import { MarkPaidButton } from './MarkPaidButton';
import { PaymentCandidatesSheet } from './PaymentCandidatesSheet';
import { SettleEstimatedForm } from './SettleEstimatedForm';

interface OpenBillCardProps {
  entry: MonthlyEntryResponse;
  month: YearMonth;
  today: string;
}

export function OpenBillCard({ entry, month, today }: OpenBillCardProps) {
  const nameId = useId();
  const [choosingPurchase, setChoosingPurchase] = useState(false);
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
      {entry.id && (
        <button
          type="button"
          onClick={() => setChoosingPurchase(true)}
          className="flex min-h-touch items-center justify-center text-[13px] font-semibold text-primary"
        >
          Pago com uma compra…
        </button>
      )}
      {entry.id && choosingPurchase && (
        <PaymentCandidatesSheet
          entry={entry}
          entryId={entry.id}
          month={month}
          onClose={() => setChoosingPurchase(false)}
        />
      )}
    </li>
  );
}
