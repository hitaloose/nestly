import type { ReactNode } from 'react';

interface ChipProps {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}

const BASE = 'h-[34px] rounded-chip border px-3 text-[13px] font-semibold';
const SELECTED = 'border-ink bg-ink text-white';
const UNSELECTED = 'border-border bg-surface text-ink';

export function Chip({ selected, onClick, children }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`${BASE} ${selected ? SELECTED : UNSELECTED}`}
    >
      {children}
    </button>
  );
}
