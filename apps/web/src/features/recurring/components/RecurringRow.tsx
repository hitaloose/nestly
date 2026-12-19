import { formatMoney, YearMonth, type RecurringExpenseResponse } from '@nestly/shared';
import { formatMonthLabel } from '../../../shared/lib/dates';
import { ChevronRightIcon } from '../../../shared/ui/icons';
import { recurringSubtitle } from '../lib/recurring-labels';

interface RecurringRowProps {
  expense: RecurringExpenseResponse;
  onSelect: (expense: RecurringExpenseResponse) => void;
}

export function RecurringRow({ expense, onSelect }: RecurringRowProps) {
  return (
    <li className="border-b border-divider last:border-b-0">
      <button
        type="button"
        onClick={() => onSelect(expense)}
        className="flex min-h-12 w-full items-center gap-3 py-2 text-left"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span>
            <span className="block truncate text-sm font-semibold">{expense.name}</span>
            <span className="block text-xs text-muted">{recurringSubtitle(expense)}</span>
          </span>
          {expense.kind === 'estimated' && <RecentSettlements expense={expense} />}
        </span>
        <span className="font-display text-sm font-semibold whitespace-nowrap tabular-nums">
          {amountLabel(expense)}
        </span>
        <ChevronRightIcon className="flex-none text-muted" />
      </button>
    </li>
  );
}

function RecentSettlements({ expense }: { expense: RecurringExpenseResponse }) {
  if (expense.recentSettlements.length === 0) {
    return null;
  }
  return (
    <span className="flex flex-wrap gap-1.5 text-xs">
      {expense.recentSettlements.map((settlement) => (
        <span key={settlement.month} className="rounded-lg bg-ground px-2 py-0.5 whitespace-nowrap">
          {shortMonthName(settlement.month)}{' '}
          <b className="font-display tabular-nums">{formatMoney(settlement.actualCents)}</b>
        </span>
      ))}
    </span>
  );
}

function amountLabel(expense: RecurringExpenseResponse): string {
  const amount = formatMoney(expense.currentAmountCents);
  return expense.kind === 'estimated' ? `≈ ${amount}` : amount;
}

function shortMonthName(month: string): string {
  return formatMonthLabel(YearMonth.parse(month)).split(' ')[0] ?? month;
}
