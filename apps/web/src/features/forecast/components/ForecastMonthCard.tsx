import { formatMoney, YearMonth, type ForecastMonthResponse } from '@nestly/shared';
import { useId } from 'react';
import { formatLongMonthLabel } from '../../../shared/lib/dates';
import { formatWholeReais } from '../../../shared/lib/money';
import { CompositionBar } from './CompositionBar';
import { ForecastMonthGroups } from './ForecastMonthGroups';

interface ForecastMonthCardProps {
  month: ForecastMonthResponse;
  largestTotalCents: number;
  onClose: () => void;
}

/** An open month: what makes up its forecast. */
export function ForecastMonthCard({ month, largestTotalCents, onClose }: ForecastMonthCardProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3 py-3.5">
      <button
        type="button"
        aria-expanded="true"
        onClick={onClose}
        className="flex min-h-touch items-end justify-between gap-3 text-left"
      >
        <span>
          <span id={titleId} className="block font-display text-lg font-semibold">
            {formatLongMonthLabel(YearMonth.parse(month.month))}
          </span>
          {month.plannedCents !== null && (
            <span className="mt-0.5 block text-xs text-muted">
              Orçamento planejado {formatWholeReais(month.plannedCents)}
            </span>
          )}
        </span>
        <span className="text-right">
          <span className="block text-xs text-muted">Previsto</span>
          <span className="block font-display text-[22px] font-semibold tabular-nums">
            {formatMoney(month.totalCents)}
          </span>
        </span>
      </button>
      <CompositionBar month={month} largestTotalCents={largestTotalCents} />
      {month.totalCents > 0 ? (
        <ForecastMonthGroups month={month} />
      ) : (
        <p className="text-sm text-muted">Nada previsto para este mês.</p>
      )}
    </section>
  );
}
