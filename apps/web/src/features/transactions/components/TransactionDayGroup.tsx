import { formatMoney } from '@nestly/shared';
import { useId } from 'react';
import { formatDayHeading } from '../../../shared/lib/dates';
import { Card } from '../../../shared/ui/Card';
import type { TransactionDay } from '../lib/group-by-day';
import { TransactionRow } from './TransactionRow';

interface TransactionDayGroupProps {
  day: TransactionDay;
  now: Date;
  paidBills: ReadonlyMap<string, string>;
}

export function TransactionDayGroup({ day, now, paidBills }: TransactionDayGroupProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <h2 id={headingId} className="text-xs font-semibold tracking-wider text-muted uppercase">
          {formatDayHeading(day.date, now)}
        </h2>
        <span className="font-display text-[13px] font-semibold text-muted tabular-nums">
          {formatMoney(day.totalCents)}
        </span>
      </div>
      <Card>
        <ul>
          {day.transactions.map((transaction) => (
            <TransactionRow
              key={transaction.id}
              transaction={transaction}
              paidBillName={paidBills.get(transaction.id) ?? null}
            />
          ))}
        </ul>
      </Card>
    </section>
  );
}
