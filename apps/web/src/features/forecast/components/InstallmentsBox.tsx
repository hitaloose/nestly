import { formatMoney, type ForecastInstallmentResponse } from '@nestly/shared';
import { useId } from 'react';

export function InstallmentsBox({
  installments,
}: {
  installments: readonly ForecastInstallmentResponse[];
}) {
  const titleId = useId();
  return (
    <div className="flex flex-col gap-1.5 rounded-xl bg-ground px-3 py-2.5">
      <p id={titleId} className="text-[11px] font-semibold tracking-[.06em] text-muted uppercase">
        Parcelas nas faturas
      </p>
      <ul aria-labelledby={titleId} className="flex flex-col gap-1.5">
        {installments.map((line) => (
          <li
            key={`${line.displayName}-${line.number}-${line.total}`}
            className="flex justify-between gap-3 text-[13px]"
          >
            <span className="min-w-0">
              {line.displayName} · {line.number} de {line.total}
            </span>
            <span className="flex-none font-display font-semibold tabular-nums">
              {formatMoney(line.amountCents)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
