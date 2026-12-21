import {
  formatMoney,
  type ForecastCardsResponse,
  type ForecastInstallmentResponse,
} from '@nestly/shared';
import { formatBillDates, titlesOfBills } from '../lib/describe-forecast';
import { DeductionLine } from './DeductionLine';
import { ForecastGroup } from './ForecastGroup';
import { ForecastLine } from './ForecastLine';
import { InstallmentsToggle } from './InstallmentsToggle';

interface CardsGroupProps {
  cards: ForecastCardsResponse;
  installments: readonly ForecastInstallmentResponse[];
}

/** The whole bills, less what does not add to the month, so the subtotal adds up. */
export function CardsGroup({ cards, installments }: CardsGroupProps) {
  const billTitles = titlesOfBills(cards.bills);
  return (
    <ForecastGroup part="cards" amount={formatMoney(cards.totalCents)}>
      <ul>
        {cards.bills.map((bill, index) => (
          <ForecastLine
            key={billTitles[index]}
            title={billTitles[index]!}
            subtitle={formatBillDates(bill)}
            amount={formatMoney(bill.totalCents)}
          />
        ))}
        <DeductionLine title="Já contadas nas recorrentes" deduction={cards.paidByRecurring} />
        <DeductionLine title="Compras ignoradas" deduction={cards.ignored} />
      </ul>
      {installments.length > 0 && <InstallmentsToggle installments={installments} />}
    </ForecastGroup>
  );
}
