import type { CategoryAllowanceResponse, YearMonth } from '@nestly/shared';
import { useId } from 'react';
import { Link } from 'react-router';
import { progressOf, toneOf } from '../../budget/lib/budget-progress';
import { categorySpendingPath } from '../../budget/lib/category-spending-path';
import { Card } from '../../../shared/ui/Card';
import { ProgressBar } from '../../../shared/ui/ProgressBar';
import { describeAllowance } from '../lib/describe-allowance';
import { formatLimitUsage } from '../lib/format-limit-usage';
import { SummarySection } from './SummarySection';

interface CategoryLimitsSectionProps {
  month: YearMonth;
  rows: readonly CategoryAllowanceResponse[];
}

export function CategoryLimitsSection({ month, rows }: CategoryLimitsSectionProps) {
  const headingId = useId();
  return (
    <SummarySection
      headingId={headingId}
      title="Limites do mês"
      link={{ to: '/budget', label: 'Ver orçamento' }}
    >
      <Card>
        <ul aria-labelledby={headingId}>
          {rows.map((row) => (
            <li key={row.category.id} className="border-b border-divider last:border-b-0">
              <Link
                to={categorySpendingPath(row.category.id, month)}
                className="flex flex-col gap-1.5 py-2.5"
              >
                <LimitUsage row={row} />
                <ProgressBar
                  label={row.category.name}
                  percentage={progressOf(row)}
                  tone={toneOf(row.status ?? 'normal')}
                />
                <Allowance row={row} />
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </SummarySection>
  );
}

function LimitUsage({ row }: { row: CategoryAllowanceResponse }) {
  const isOver = row.status === 'over_limit';
  return (
    <div className="flex items-baseline justify-between gap-3 text-sm">
      <span className="flex min-w-0 items-center gap-1.5 font-semibold">
        <span className="truncate">{row.category.name}</span>
        {isOver && (
          <span className="rounded-md bg-danger-soft px-1.5 py-0.5 text-[11px] font-bold text-danger uppercase">
            Estourou
          </span>
        )}
      </span>
      <span
        className={`flex-none font-display font-semibold tabular-nums ${isOver ? 'text-danger' : ''}`}
      >
        {formatLimitUsage(row.spentCents, row.limitCents ?? 0)}
      </span>
    </div>
  );
}

function Allowance({ row }: { row: CategoryAllowanceResponse }) {
  const { available, pace } = describeAllowance(row);
  return (
    <div className="flex flex-wrap justify-between gap-x-3 text-xs tabular-nums">
      <span className={`font-semibold ${row.availableCents < 0 ? 'text-danger' : ''}`}>
        {available}
      </span>
      {pace && <span className="text-muted">{pace}</span>}
    </div>
  );
}
