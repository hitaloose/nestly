import type { CompositionShare } from '../lib/describe-forecast';
import { describeComposition } from '../lib/describe-forecast';
import { PART_COLOR_CLASS } from './forecast-parts';

export function CompositionBar({ shares }: { shares: readonly CompositionShare[] }) {
  return (
    <div
      role="img"
      aria-label={describeComposition(shares)}
      className="flex h-2.5 gap-0.5 overflow-hidden rounded-[5px]"
    >
      {shares.map(({ part, percentage }) => (
        <div key={part} className={PART_COLOR_CLASS[part]} style={{ width: `${percentage}%` }} />
      ))}
    </div>
  );
}
