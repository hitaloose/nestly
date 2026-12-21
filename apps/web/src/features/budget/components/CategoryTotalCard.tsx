import { formatMoney, type CategorySpendingResponse } from '@nestly/shared';
import { ProgressBar } from '../../../shared/ui/ProgressBar';
import { progressOf, toneOf } from '../lib/budget-progress';

export function CategoryTotalCard({ spending }: { spending: CategorySpendingResponse }) {
  const { spentCents, limitCents, status } = spending;
  return (
    <section
      aria-label="Total do mês"
      className="flex flex-col gap-2.5 rounded-card border border-border bg-surface px-4 py-3.5"
    >
      <p className="font-display tabular-nums">
        <b
          className={`text-2xl font-semibold ${status === 'over_limit' ? 'text-danger' : 'text-ink'}`}
        >
          {formatMoney(spentCents)}
        </b>
        {limitCents !== null && (
          <span className="text-sm text-muted"> de {formatMoney(limitCents)}</span>
        )}
      </p>
      {status && (
        <ProgressBar
          label="Gasto do limite"
          percentage={progressOf(spending)}
          tone={toneOf(status)}
          className="h-2"
        />
      )}
    </section>
  );
}
