import { formatMoney, type BudgetStatus, type CategoryBudgetResponse } from '@nestly/shared';
import { Link } from 'react-router';
import { ProgressBar } from '../../../shared/ui/ProgressBar';
import { progressOf, toneOf } from '../lib/budget-progress';

const STATUS_LABEL: Partial<Record<BudgetStatus, string>> = {
  near_limit: 'Perto do limite',
  over_limit: 'Passou do limite',
};

interface CategoryBudgetRowProps {
  row: CategoryBudgetResponse;
  /** Where to see what makes up the total. */
  to: string;
}

export function CategoryBudgetRow({ row, to }: CategoryBudgetRowProps) {
  const { category, limitCents, status } = row;
  return (
    <li className="border-b border-divider last:border-b-0">
      <Link to={to} className="flex min-h-touch flex-col justify-center gap-1.5 py-2.5">
        <div className="flex items-baseline justify-between gap-3 text-sm">
          <CategoryName name={category.name} color={category.color} />
          <span
            className={`font-display tabular-nums ${status === 'over_limit' ? 'text-danger' : ''}`}
          >
            <b className="font-semibold">{formatMoney(row.spentCents)}</b>
            {limitCents !== null && (
              <span className={status === 'over_limit' ? '' : 'text-muted'}>
                {' '}
                de {formatMoney(limitCents)}
              </span>
            )}
          </span>
        </div>
        {status && (
          <>
            <ProgressBar label={category.name} percentage={progressOf(row)} tone={toneOf(status)} />
            {STATUS_LABEL[status] && (
              <span
                className={`text-xs font-semibold ${status === 'over_limit' ? 'text-danger' : 'text-warning'}`}
              >
                {STATUS_LABEL[status]}
              </span>
            )}
          </>
        )}
      </Link>
    </li>
  );
}

export function UncategorizedRow({ cents, to }: { cents: number; to: string }) {
  return (
    <li className="border-b border-divider last:border-b-0">
      <Link to={to} className="flex min-h-touch items-center justify-between gap-3 py-2.5 text-sm">
        <CategoryName name="Sem categoria" color="#5E6863" />
        <b className="font-display font-semibold tabular-nums">{formatMoney(cents)}</b>
      </Link>
    </li>
  );
}

function CategoryName({ name, color }: { name: string; color: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2 font-semibold">
      <span
        aria-hidden="true"
        className="size-2.5 flex-none rounded-[3px]"
        style={{ backgroundColor: color }}
      />
      <span className="truncate">{name}</span>
    </span>
  );
}
