import { useId, type ReactNode } from 'react';
import type { ForecastPart } from '../lib/describe-forecast';
import { PART_COLOR_CLASS, PART_TITLE } from './forecast-parts';

interface ForecastGroupProps {
  part: ForecastPart;
  amount: string;
  children: ReactNode;
}

/** One part of the month: its color, title and subtotal over what makes it up. */
export function ForecastGroup({ part, amount, children }: ForecastGroupProps) {
  const titleId = useId();
  return (
    <div role="group" aria-labelledby={titleId} className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`size-2.5 flex-none rounded-[3px] ${PART_COLOR_CLASS[part]}`}
          />
          <span
            id={titleId}
            className="text-[11px] font-semibold tracking-[.06em] text-muted uppercase"
          >
            {PART_TITLE[part]}
          </span>
        </span>
        <span className="font-display text-[15px] font-semibold tabular-nums">{amount}</span>
      </div>
      {children}
    </div>
  );
}
