import type { ReactNode } from 'react';

const SECTION_TITLE_CLASS = 'text-xs font-semibold tracking-wider text-muted uppercase';

export function BudgetSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className={SECTION_TITLE_CLASS}>{title}</h2>
      <ul aria-label={title} className="rounded-card border border-border bg-surface px-3.5">
        {children}
      </ul>
    </section>
  );
}
