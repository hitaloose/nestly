import type { ReactNode } from 'react';

export type ChipTone = 'neutral' | 'danger';

interface ChipProps {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  tone?: ChipTone;
}

const BASE = 'h-[34px] rounded-chip border px-3 text-[13px] font-semibold';
const SELECTED = 'border-ink bg-ink text-white';
const UNSELECTED_BY_TONE: Record<ChipTone, string> = {
  neutral: 'border-border bg-surface text-ink',
  danger: 'border-[#F0C8AE] bg-danger-soft text-danger',
};

export function Chip({ selected, onClick, children, tone = 'neutral' }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`${BASE} ${selected ? SELECTED : UNSELECTED_BY_TONE[tone]}`}
    >
      {children}
    </button>
  );
}
