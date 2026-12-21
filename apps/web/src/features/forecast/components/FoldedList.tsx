import { useState, type ReactNode } from 'react';
import { ChevronRightIcon } from '../../../shared/ui/icons';

interface FoldedListProps {
  /** What the closed list says about itself. */
  summary: ReactNode;
  /** The accessible name of the open list. */
  label: string;
  children: ReactNode;
}

/** A list folded behind its summary, so a long list does not bury the month. */
export function FoldedList({ summary, label, children }: FoldedListProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-touch items-center justify-between gap-3 rounded-xl bg-ground px-3 py-2 text-left text-sm"
      >
        <span className="min-w-0">{summary}</span>
        <ChevronRightIcon
          className={`flex-none text-muted transition-transform ${open ? 'rotate-90' : ''}`}
        />
      </button>
      {open && (
        <ul aria-label={label} className="flex flex-col gap-1.5 rounded-xl bg-ground px-3 py-2.5">
          {children}
        </ul>
      )}
    </div>
  );
}

interface FoldedListLineProps {
  name: string;
  amount: string;
}

export function FoldedListLine({ name, amount }: FoldedListLineProps) {
  return (
    <li className="flex justify-between gap-3 text-[13px]">
      <span className="min-w-0">{name}</span>
      <span className="flex-none font-display font-semibold tabular-nums">{amount}</span>
    </li>
  );
}
