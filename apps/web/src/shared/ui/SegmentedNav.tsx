import { NavLink } from 'react-router';

export interface SegmentedNavItem {
  to: string;
  label: string;
}

interface SegmentedNavProps {
  label: string;
  items: readonly SegmentedNavItem[];
}

const SEGMENT = 'flex h-9 flex-1 items-center justify-center rounded-[9px] text-sm font-semibold';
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
        </NavLink>
      ))}
    </nav>
  );
}
