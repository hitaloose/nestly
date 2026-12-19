import { NavLink } from 'react-router';

export interface SegmentedNavItem {
  to: string;
  label: string;
  /** When set, a dot marks the segment and this text describes it to screen readers. */
  attention?: string;
}

interface SegmentedNavProps {
  label: string;
  items: readonly SegmentedNavItem[];
}

const SEGMENT =
  'flex h-9 flex-1 items-center justify-center gap-1.5 rounded-[9px] text-sm font-semibold';
const ACTIVE = 'bg-surface text-ink shadow-sm';
const INACTIVE = 'text-muted';

export function SegmentedNav({ label, items }: SegmentedNavProps) {
  return (
    <nav aria-label={label} className="flex gap-1 rounded-xl bg-[#E6E9E4] p-[3px]">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end
          className={({ isActive }) => `${SEGMENT} ${isActive ? ACTIVE : INACTIVE}`}
        >
          {item.label}
          {item.attention && <AttentionDot description={item.attention} />}
        </NavLink>
      ))}
    </nav>
  );
}

function AttentionDot({ description }: { description: string }) {
  return (
    <>
      <span aria-hidden="true" className="size-[7px] rounded-full bg-warning" />
      <span className="sr-only">{description}</span>
    </>
  );
}
