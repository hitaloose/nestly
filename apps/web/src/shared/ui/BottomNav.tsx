import type { ComponentType } from 'react';
import { NavLink } from 'react-router';
import { CalendarIcon, ListIcon, PieIcon, SlidersIcon, TrendIcon } from './icons';

interface NavItem {
  label: string;
  to: string;
  Icon: ComponentType;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Hoje', to: '/', Icon: CalendarIcon },
  { label: 'Despesas', to: '/transactions', Icon: ListIcon },
  { label: 'Orçamento', to: '/budget', Icon: PieIcon },
  { label: 'Próximos', to: '/forecast', Icon: TrendIcon },
  { label: 'Ajustes', to: '/settings', Icon: SlidersIcon },
];

export function BottomNav() {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 flex justify-around border-t border-border bg-surface px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom),12px)]"
    >
      {NAV_ITEMS.map(({ label, to, Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `flex min-h-12 min-w-15 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              isActive ? 'text-primary' : 'text-muted hover:text-ink'
            }`
          }
        >
          <Icon />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
