import { useState } from 'react';
import { ChevronRightIcon } from '../../../shared/ui/icons';
import {
  formatAllChargeNames,
  formatChargeNames,
  type ForecastPart,
} from '../lib/describe-forecast';
import { ForecastGroup } from './ForecastGroup';

interface RecurringGroupProps {
  part: ForecastPart;
  amount: string;
  count: string;
  names: readonly string[];
}

/** Fixed or estimated expenses: how many and their names. */
export function RecurringGroup({ part, amount, count, names }: RecurringGroupProps) {
  return (
    <ForecastGroup part={part} amount={amount}>
      <div className="py-1 text-sm">
        <p className="font-semibold">{count}</p>
        <ChargeNames names={names} />
      </div>
    </ForecastGroup>
  );
}

function ChargeNames({ names }: { names: readonly string[] }) {
  const [open, setOpen] = useState(false);
  const shortList = formatChargeNames(names);
  const fullList = formatAllChargeNames(names);
  if (shortList === fullList) {
    return <p className="text-xs text-muted">{fullList}</p>;
  }
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={() => setOpen(!open)}
      className="flex min-h-touch w-full items-center justify-between gap-3 text-left text-xs text-muted"
    >
      <span>{open ? fullList : shortList}</span>
      <ChevronRightIcon className={`flex-none transition-transform ${open ? 'rotate-90' : ''}`} />
    </button>
  );
}
