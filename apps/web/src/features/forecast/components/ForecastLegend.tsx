import type { ForecastPart } from '../lib/describe-forecast';
import { PART_COLOR_CLASS, PART_TITLE } from './forecast-parts';

/** What each bar color means, for the parts the months have. */
export function ForecastLegend({ parts }: { parts: readonly ForecastPart[] }) {
  if (parts.length === 0) {
    return null;
  }
  return (
    <ul aria-label="Legenda" className="flex gap-4 text-xs text-muted">
      {parts.map((part) => (
        <li key={part} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`size-2.5 flex-none rounded-[3px] ${PART_COLOR_CLASS[part]}`}
          />
          {PART_TITLE[part]}
        </li>
      ))}
    </ul>
  );
}
