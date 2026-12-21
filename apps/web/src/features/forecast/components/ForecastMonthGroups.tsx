import type { ForecastMonthResponse } from '@nestly/shared';
import { CardsGroup } from './CardsGroup';
import { RecurringGroup } from './RecurringGroup';

/** The open month split into cards, fixed and estimated, each with its subtotal. */
export function ForecastMonthGroups({ month }: { month: ForecastMonthResponse }) {
  const { fixed, estimated } = month;
  return (
    <div className="flex flex-col gap-4 pt-1">
      {month.cards.bills.length > 0 && (
        <CardsGroup cards={month.cards} installments={month.installments} />
      )}
      {fixed.charges.length > 0 && <RecurringGroup kind="fixed" group={fixed} />}
      {estimated.charges.length > 0 && <RecurringGroup kind="estimated" group={estimated} />}
    </div>
  );
}
