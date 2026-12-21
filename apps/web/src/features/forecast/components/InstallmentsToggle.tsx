import { formatMoney, type ForecastInstallmentResponse } from '@nestly/shared';
import { useState } from 'react';
import { ChevronRightIcon } from '../../../shared/ui/icons';
import { formatInstallmentsSummary, withoutInstallmentCounter } from '../lib/describe-forecast';

/** The installments in the bills, folded so a long list does not bury the month. */
export function InstallmentsToggle({
  installments,
}: {
  installments: readonly ForecastInstallmentResponse[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-touch items-center justify-between gap-3 rounded-xl bg-ground px-3 text-left text-sm"
      >
        <span>{formatInstallmentsSummary(installments)}</span>
        <ChevronRightIcon
          className={`flex-none text-muted transition-transform ${open ? 'rotate-90' : ''}`}
        />
      </button>
      {open && (
        <ul
          aria-label="Parcelas nas faturas"
          className="flex flex-col gap-1.5 rounded-xl bg-ground px-3 py-2.5"
        >
          {installments.map((line) => (
            <li
              key={`${line.displayName}-${line.number}-${line.total}`}
              className="flex justify-between gap-3 text-[13px]"
            >
              <span className="min-w-0">
                {withoutInstallmentCounter(line.displayName)} · {line.number} de {line.total}
              </span>
              <span className="flex-none font-display font-semibold tabular-nums">
                {formatMoney(line.amountCents)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
