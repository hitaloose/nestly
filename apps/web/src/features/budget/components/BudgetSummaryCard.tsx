import { formatMoney, type MonthBudgetResponse } from '@nestly/shared';
import { useId } from 'react';
import { ProgressBar } from '../../../shared/ui/ProgressBar';

const FULL_PERCENTAGE = 100;

export function BudgetSummaryCard({ budget }: { budget: MonthBudgetResponse }) {
  const titleId = useId();
  const isOver = budget.freeCents < 0;
  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-2.5 rounded-card border border-border bg-surface px-4 py-3.5"
    >
      <h2 id={titleId} className="sr-only">
        Resumo do mês
      </h2>
      <dl className="grid grid-cols-3 gap-2">
        <Figure label="Planejado" cents={budget.plannedCents} />
        <Figure label="Gasto" cents={budget.spentCents} />
        <Figure
          label="Livre"
          cents={budget.freeCents}
          valueClassName={isOver ? 'text-danger' : 'text-primary'}
        />
      </dl>
      {budget.plannedCents > 0 && (
        <ProgressBar
          label="Gasto do planejado"
          percentage={(budget.spentCents / budget.plannedCents) * FULL_PERCENTAGE}
          tone={isOver ? 'danger' : 'primary'}
          className="h-2"
        />
      )}
    </section>
  );
}

interface FigureProps {
  label: string;
  cents: number;
  valueClassName?: string;
}

function Figure({ label, cents, valueClassName = '' }: FigureProps) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted">{label}</dt>
      <dd
        className={`mt-0.5 font-display text-[17px] font-semibold tabular-nums ${valueClassName}`}
      >
        {formatMoney(cents)}
      </dd>
    </div>
  );
}
