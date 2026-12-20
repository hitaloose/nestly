import { formatMoney, YearMonth, type ForecastMonthResponse } from '@nestly/shared';
import { useId } from 'react';
import { formatLongMonthLabel } from '../../../shared/lib/dates';
import { formatWholeReais } from '../../../shared/lib/money';
import { compositionOf } from '../lib/describe-forecast';
import { CompositionBar } from './CompositionBar';
import { ForecastMonthLines } from './ForecastMonthLines';
import { InstallmentsBox } from './InstallmentsBox';

interface ForecastMonthCardProps {
  month: ForecastMonthResponse;
  onClose: () => void;
}

/** An open month: what makes up its forecast. */
export function ForecastMonthCard({ month, onClose }: ForecastMonthCardProps) {
  const titleId = useId();
  const shares = compositionOf(month);
  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-3 rounded-card border border-border bg-surface px-4 py-3.5"
    >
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
      {shares.length === 0 ? (
        <p className="text-sm text-muted">Nada previsto para este mês.</p>
      ) : (
        <>
          <CompositionBar shares={shares} />
          <ForecastMonthLines month={month} />
        </>
      )}
      {month.installments.length > 0 && <InstallmentsBox installments={month.installments} />}
    </section>
  );
}
