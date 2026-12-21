import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ChevronLeftIcon } from './icons';
import { PageTitle } from './PageTitle';

export interface BackLink {
  to: string;
  label: string;
}

interface PageProps {
  title: string;
  backTo?: BackLink;
  /** A short line above the title, such as the date. */
  eyebrow?: string;
  /** Controls shown on the title row, such as a month switcher. */
  headerAside?: ReactNode;
  children?: ReactNode;
}

// The header stays put and only the body scrolls, so the back link never leaves the screen.
// The body is positioned because `sr-only` content is absolute: otherwise it escapes the scroll
// and makes the whole page scroll too.
export function Page({ title, backTo, eyebrow, headerAside, children }: PageProps) {
  return (
    <>
      <header className="flex flex-none flex-col gap-0.5 px-5 pt-[max(env(safe-area-inset-top),24px)] pb-3">
        {backTo && <BackButton {...backTo} />}
        <div className="flex items-center justify-between gap-3">
          <div>
            {eyebrow && <p className="text-[13px] text-muted">{eyebrow}</p>}
            <PageTitle>{title}</PageTitle>
          </div>
          {headerAside}
        </div>
      </header>
      <main className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-5 pb-6">
        {children}
      </main>
    </>
  );
}

function BackButton({ to, label }: BackLink) {
  return (
    <Link
      to={to}
      className="-ml-1 flex min-h-touch items-center gap-0.5 self-start pr-2 text-sm font-semibold text-primary"
    >
      <ChevronLeftIcon />
      {label}
    </Link>
  );
}
