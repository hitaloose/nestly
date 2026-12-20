import type { ReactNode } from 'react';
import { Link } from 'react-router';

interface SummarySectionProps {
  headingId: string;
  title: string;
  link?: { to: string; label: string };
  children: ReactNode;
}

export function SummarySection({ headingId, title, link, children }: SummarySectionProps) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h2 id={headingId} className="text-xs font-semibold tracking-wider text-muted uppercase">
          {title}
        </h2>
        {link && (
          <Link
            to={link.to}
            className="flex min-h-8 items-center text-[13px] font-semibold text-primary"
          >
            {link.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
