import type { ForecastPart } from '../lib/describe-forecast';

/** One color per part, shared by the composition bar and the line swatches. */
export const PART_COLOR_CLASS: Record<ForecastPart, string> = {
  cards: 'bg-primary',
  fixed: 'bg-primary-muted',
  estimated: 'bg-warning',
};
