import { formatMoney, type BudgetStatus, type CategoryBudgetResponse } from '@nestly/shared';
import { ProgressBar } from '../../../shared/ui/ProgressBar';
import { progressOf, toneOf } from '../lib/budget-progress';

const STATUS_LABEL: Partial<Record<BudgetStatus, string>> = {
  near_limit: 'Perto do limite',
  over_limit: 'Passou do limite',
};

export function CategoryBudgetRow({ row }: { row: CategoryBudgetResponse }) {
  const { category, limitCents, status } = row;
  return (
    <li className="flex flex-col gap-1.5 border-b border-divider py-2.5 last:border-b-0">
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
    </li>
  );
}

export function UncategorizedRow({ cents }: { cents: number }) {
  return (
    <li className="flex items-baseline justify-between gap-3 border-b border-divider py-2.5 text-sm last:border-b-0">
      <CategoryName name="Sem categoria" color="#5E6863" />
      <b className="font-display font-semibold tabular-nums">{formatMoney(cents)}</b>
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
