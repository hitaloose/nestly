import type { ForecastPart } from '../lib/describe-forecast';
import { PART_COLOR_CLASS } from './forecast-parts';

interface ForecastLineProps {
  part: ForecastPart;
  title: string;
  subtitle: string;
  amount: string;
}

export function ForecastLine({ part, title, subtitle, amount }: ForecastLineProps) {
  return (
    <li className="flex items-center justify-between gap-3 border-b border-divider py-2 text-sm last:border-b-0">
      <span className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className={`size-2.5 flex-none rounded-[3px] ${PART_COLOR_CLASS[part]}`}
        />
        <span className="min-w-0">
          <span className="block font-semibold">{title}</span>
          <span className="block text-xs text-muted">{subtitle}</span>
        </span>
      </span>
      <span className="flex-none font-display font-semibold tabular-nums">{amount}</span>
    </li>
  );
}
