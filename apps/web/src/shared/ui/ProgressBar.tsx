/** inverse is the light bar for the primary-colored card. */
export type ProgressTone = 'primary' | 'warning' | 'danger' | 'inverse';

const MIN_PERCENTAGE = 0;
const MAX_PERCENTAGE = 100;

const FILL_CLASS: Record<ProgressTone, string> = {
  primary: 'bg-primary',
  warning: 'bg-warning',
  danger: 'bg-danger',
  inverse: 'bg-white',
};

const DEFAULT_TRACK_CLASS = 'bg-[#E6E9E4]';
const TRACK_CLASS: Partial<Record<ProgressTone, string>> = { inverse: 'bg-white/20' };

interface ProgressBarProps {
  label: string;
  percentage: number;
  tone: ProgressTone;
  className?: string;
}

export function ProgressBar({ label, percentage, tone, className = 'h-1.5' }: ProgressBarProps) {
  const value = Math.round(Math.min(MAX_PERCENTAGE, Math.max(MIN_PERCENTAGE, percentage)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={MIN_PERCENTAGE}
      aria-valuemax={MAX_PERCENTAGE}
      className={`overflow-hidden rounded-full ${TRACK_CLASS[tone] ?? DEFAULT_TRACK_CLASS} ${className}`}
    >
      <div className={`h-full ${FILL_CLASS[tone]}`} style={{ width: `${value}%` }} />
    </div>
  );
}
