import type { YearMonth } from '@nestly/shared';
import { formatMonthLabel } from '../../../shared/lib/dates';
import { ChevronLeftIcon, ChevronRightIcon } from '../../../shared/ui/icons';

interface MonthSwitcherProps {
  month: YearMonth;
  onChange: (month: YearMonth) => void;
}

const ARROW = 'flex size-touch items-center justify-center rounded-[10px] text-muted';

export function MonthSwitcher({ month, onChange }: MonthSwitcherProps) {
  return (
    <div className="flex items-center">
      <button
        type="button"
        aria-label="Mês anterior"
        className={ARROW}
        onClick={() => onChange(month.previous())}
      >
        <ChevronLeftIcon />
      </button>
      <span className="text-sm font-semibold">{formatMonthLabel(month)}</span>
      <button
        type="button"
        aria-label="Próximo mês"
        className={ARROW}
        onClick={() => onChange(month.next())}
      >
        <ChevronRightIcon />
      </button>
    </div>
  );
}
