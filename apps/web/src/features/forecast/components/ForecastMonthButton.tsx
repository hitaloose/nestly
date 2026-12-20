import { YearMonth, type ForecastMonthResponse } from '@nestly/shared';
import { formatLongMonthLabel } from '../../../shared/lib/dates';
import { formatWholeReais } from '../../../shared/lib/money';
import { formatMonthBreakdown } from '../lib/describe-forecast';

interface ForecastMonthButtonProps {
  month: ForecastMonthResponse;
  onOpen: () => void;
}

/** A closed month: its total and a line on what makes it up. */
export function ForecastMonthButton({ month, onOpen }: ForecastMonthButtonProps) {
  return (
    <button
      type="button"
      aria-expanded="false"
      onClick={onOpen}
      className="flex min-h-touch w-full items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3.5 text-left"
    >
      <span className="min-w-0">
        <span className="block font-display text-base font-semibold">
          {formatLongMonthLabel(YearMonth.parse(month.month))}
        </span>
        <span className="block text-xs text-muted">{formatMonthBreakdown(month)}</span>
      </span>
      <span className="flex-none font-display text-[17px] font-semibold whitespace-nowrap tabular-nums">
        {formatWholeReais(month.totalCents)}
      </span>
    </button>
  );
}
