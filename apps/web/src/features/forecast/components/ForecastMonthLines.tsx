import { formatMoney, type ForecastMonthResponse } from '@nestly/shared';
import { formatBillDates, formatChargeNames, titlesOfBills } from '../lib/describe-forecast';
import { DeductionLine } from './DeductionLine';
import { ForecastLine } from './ForecastLine';

const ESTIMATED_PREFIX = '≈ ';

export function ForecastMonthLines({ month }: { month: ForecastMonthResponse }) {
  const billTitles = titlesOfBills(month.cards.bills);
  return (
    <ul aria-label="Composição do mês">
      {month.cards.bills.map((bill, index) => (
        <ForecastLine
          key={billTitles[index]}
          part="cards"
          title={billTitles[index]!}
          subtitle={formatBillDates(bill)}
          amount={formatMoney(bill.totalCents)}
        />
      ))}
      <DeductionLine title="Já nas recorrentes" deduction={month.cards.paidByRecurring} />
      <DeductionLine title="Compras ignoradas" deduction={month.cards.ignored} />
      {month.fixed.names.length > 0 && (
        <ForecastLine
          part="fixed"
          title="Fixas"
          subtitle={formatChargeNames(month.fixed.names)}
          amount={formatMoney(month.fixed.totalCents)}
        />
      )}
      {month.estimated.names.length > 0 && (
        <ForecastLine
          part="estimated"
          title="Estimadas"
          subtitle={`${formatChargeNames(month.estimated.names)}, pela média`}
          amount={`${ESTIMATED_PREFIX}${formatMoney(month.estimated.totalCents)}`}
        />
      )}
    </ul>
  );
}
