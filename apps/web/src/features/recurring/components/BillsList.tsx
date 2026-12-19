import type { ReactNode } from 'react';
import { SECTION_TITLE_CLASS } from './fields';

interface BillsListProps {
  title: string;
  /** Wraps the list in a card; the bills to settle are cards of their own. */
  carded?: boolean;
  children: ReactNode;
}

export function BillsList({ title, carded = false, children }: BillsListProps) {
  const listClass = carded
    ? 'rounded-card border border-border bg-surface px-3.5'
    : 'flex flex-col gap-2';
  return (
    <section className="flex flex-col gap-2">
      <h2 className={SECTION_TITLE_CLASS}>{title}</h2>
      <ul aria-label={title} className={listClass}>
        {children}
      </ul>
    </section>
  );
}
