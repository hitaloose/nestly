import type { ForecastPart } from '../lib/describe-forecast';

/** One color per part, shared by the bars, the legend and the group headers. */
export const PART_COLOR_CLASS: Record<ForecastPart, string> = {
  cards: 'bg-primary',
  fixed: 'bg-primary-muted',
  estimated: 'bg-warning',
};

export const PART_TITLE: Record<ForecastPart, string> = {
  cards: 'Cartões',
  fixed: 'Fixas',
  estimated: 'Estimadas',
};
