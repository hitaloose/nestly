import { formatMoney, type RecurringExpenseResponse, type YearMonth } from '@nestly/shared';
import { isVersionInForce, valueVersionPeriod } from '../lib/recurring-labels';
import { SECTION_TITLE_CLASS } from './fields';

interface ValueHistoryProps {
  expense: RecurringExpenseResponse;
  currentMonth: YearMonth;
}

export function ValueHistory({ expense, currentMonth }: ValueHistoryProps) {
  return (
    <section className="flex flex-col gap-1">
      <h3 className={SECTION_TITLE_CLASS}>Histórico de valores</h3>
      <ul>
        {expense.valueVersions.map((version) => {
          const inForce = isVersionInForce(version, currentMonth);
          return (
            <li
              key={version.effectiveFrom}
              className="flex items-center justify-between border-b border-divider py-2.5 text-sm last:border-b-0"
            >
              <span className="flex items-center gap-2">
                {valueVersionPeriod(version, currentMonth)}
                {inForce && <InForceBadge />}
              </span>
              <span
                className={`font-display font-semibold tabular-nums ${inForce ? '' : 'text-muted'}`}
              >
                {formatMoney(version.amountCents)}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function InForceBadge() {
  return (
    <span className="rounded-md bg-success-soft px-1.5 py-0.5 text-[11px] font-bold tracking-wide text-success uppercase">
      Vigente
    </span>
  );
}
