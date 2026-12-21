import type { MonthlyEntryResponse } from '@nestly/shared';
import { Link } from 'react-router';
import { localDateOf } from '../../../shared/lib/dates';
import { BillIdentity } from '../../recurring/components/BillIdentity';
import {
  billAmountLabel,
  openBillSubtitle,
  settledBillSubtitle,
} from '../../recurring/lib/bill-labels';
import { BudgetSection } from './BudgetSection';

interface CategoryBillsProps {
  /** YYYY-MM */
  month: string;
  bills: readonly MonthlyEntryResponse[];
}

/** The bills counted in the category; they are settled on their own screen. */
export function CategoryBills({ month, bills }: CategoryBillsProps) {
  const today = localDateOf(new Date());
  return (
    <BudgetSection title="Contas do mês">
      {bills.map((bill) => (
        <li key={bill.recurringExpenseId} className="border-b border-divider last:border-b-0">
          <Link
            to={`/transactions/bills?month=${month}`}
            className="flex min-h-14 items-center gap-3 py-2"
          >
            <BillIdentity entry={bill} subtitle={billSubtitle(bill, today)} />
            <span className="font-display text-[15px] font-semibold tabular-nums">
              {billAmountLabel(bill)}
            </span>
          </Link>
        </li>
      ))}
    </BudgetSection>
  );
}

function billSubtitle(bill: MonthlyEntryResponse, today: string): string {
  if (bill.status === 'open') {
    return openBillSubtitle(bill, today);
  }
  const subtitle = settledBillSubtitle(bill, today);
  return bill.payment ? `${subtitle} · Paga com ${bill.payment.displayName}` : subtitle;
}
