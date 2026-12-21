import { formatMoney, type ForecastInstallmentResponse } from '@nestly/shared';
import { formatInstallmentsSummary, withoutInstallmentCounter } from '../lib/describe-forecast';
import { FoldedList, FoldedListLine } from './FoldedList';

export function InstallmentsToggle({
  installments,
}: {
  installments: readonly ForecastInstallmentResponse[];
}) {
  return (
    <FoldedList summary={formatInstallmentsSummary(installments)} label="Parcelas nas faturas">
      {installments.map((line) => (
        <FoldedListLine
          key={`${line.displayName}-${line.number}-${line.total}`}
          name={`${withoutInstallmentCounter(line.displayName)} · ${line.number} de ${line.total}`}
          amount={formatMoney(line.amountCents)}
        />
      ))}
    </FoldedList>
  );
}
