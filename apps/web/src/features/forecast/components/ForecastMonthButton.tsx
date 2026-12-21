import { YearMonth, type ForecastMonthResponse } from '@nestly/shared';
import { formatLongMonthLabel } from '../../../shared/lib/dates';
import { formatWholeReais } from '../../../shared/lib/money';
import { formatMonthBreakdown } from '../lib/describe-forecast';
import { CompositionBar } from './CompositionBar';

interface ForecastMonthButtonProps {
  month: ForecastMonthResponse;
  largestTotalCents: number;
  onOpen: () => void;
}

/** A closed month: its total, its bar and a line on what makes it up. */
export function ForecastMonthButton({
  month,
  largestTotalCents,
  onOpen,
}: ForecastMonthButtonProps) {
  return (
    <button
      type="button"
      aria-expanded="false"
      onClick={onOpen}
      className="flex min-h-touch w-full flex-col gap-2 py-3.5 text-left"
    >
      <span className="flex items-baseline justify-between gap-3">
        <span className="font-display text-base font-semibold">
          {formatLongMonthLabel(YearMonth.parse(month.month))}
        </span>
        <span className="flex-none font-display text-[17px] font-semibold whitespace-nowrap tabular-nums">
          {formatWholeReais(month.totalCents)}
        </span>
      </span>
      <CompositionBar month={month} largestTotalCents={largestTotalCents} />
      <span className="text-xs text-muted">{formatMonthBreakdown(month)}</span>
    </button>
  );
}
