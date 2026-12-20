import type { CategoryBudgetResponse } from '@nestly/shared';
import { useId } from 'react';
import { progressOf, toneOf } from '../../budget/lib/budget-progress';
import { Card } from '../../../shared/ui/Card';
import { ProgressBar } from '../../../shared/ui/ProgressBar';
import { formatLimitUsage } from '../lib/format-limit-usage';
import { SummarySection } from './SummarySection';

export function NearLimitSection({ rows }: { rows: readonly CategoryBudgetResponse[] }) {
  const headingId = useId();
  return (
    <SummarySection
      headingId={headingId}
      title="Perto do limite"
      link={{ to: '/budget', label: 'Ver orçamento' }}
    >
      <Card>
        <ul aria-labelledby={headingId}>
          {rows.map((row) => (
            <NearLimitRow key={row.category.id} row={row} />
          ))}
        </ul>
      </Card>
    </SummarySection>
  );
}

function NearLimitRow({ row }: { row: CategoryBudgetResponse }) {
  const isOver = row.status === 'over_limit';
  return (
    <li className="flex flex-col gap-1.5 border-b border-divider py-2.5 last:border-b-0">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="flex min-w-0 items-center gap-1.5 font-semibold">
          <span className="truncate">{row.category.name}</span>
          {isOver && (
            <span className="rounded-md bg-danger-soft px-1.5 py-0.5 text-[11px] font-bold text-danger uppercase">
              Estourou
            </span>
          )}
        </span>
        <span className={`font-display font-semibold tabular-nums ${isOver ? 'text-danger' : ''}`}>
          {formatLimitUsage(row.spentCents, row.limitCents ?? 0)}
        </span>
      </div>
      <ProgressBar
        label={row.category.name}
        percentage={progressOf(row)}
        tone={toneOf(row.status ?? 'normal')}
      />
    </li>
  );
}
