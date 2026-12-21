import type { MonthlyEntryResponse, YearMonth } from '@nestly/shared';
import { useState } from 'react';
import { AwaitingBillRow } from './AwaitingBillRow';
import { BillsList } from './BillsList';
import { PaymentCandidatesSheet } from './PaymentCandidatesSheet';

interface AwaitingBillsProps {
  entries: MonthlyEntryResponse[];
  month: YearMonth;
  today: string;
}

export function AwaitingBills({ entries, month, today }: AwaitingBillsProps) {
  const [selected, setSelected] = useState<MonthlyEntryResponse | null>(null);
  return (
    <>
      {entries.length > 0 && (
        <BillsList title="Aguardando no cartão" carded>
          {entries.map((entry) => (
            <AwaitingBillRow
              key={entry.recurringExpenseId}
              entry={entry}
              today={today}
              onSelect={setSelected}
            />
          ))}
        </BillsList>
      )}
      {selected?.id && (
        <PaymentCandidatesSheet
          entry={selected}
          entryId={selected.id}
          month={month}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
