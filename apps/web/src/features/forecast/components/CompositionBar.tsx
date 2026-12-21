import type { ForecastMonthResponse } from '@nestly/shared';
import { compositionOf, describeComposition, scaledCompositionOf } from '../lib/describe-forecast';
import { PART_COLOR_CLASS } from './forecast-parts';

interface CompositionBarProps {
  month: ForecastMonthResponse;
  largestTotalCents: number;
}

/** The month's parts, as long as the month is next to the most expensive one. */
export function CompositionBar({ month, largestTotalCents }: CompositionBarProps) {
  const shares = scaledCompositionOf(month, largestTotalCents);
  if (shares.length === 0) {
    return null;
  }
  return (
    <div
      role="img"
      aria-label={describeComposition(compositionOf(month))}
      className="flex h-2 overflow-hidden rounded-full bg-ground"
    >
      {shares.map(({ part, percentage }) => (
        <div
          key={part}
          className={`border-r-2 border-surface last:border-r-0 ${PART_COLOR_CLASS[part]}`}
          style={{ width: `${percentage}%` }}
        />
      ))}
    </div>
  );
}
