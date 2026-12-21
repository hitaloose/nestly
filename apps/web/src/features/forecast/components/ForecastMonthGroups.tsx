import { formatMoney, type ForecastMonthResponse } from '@nestly/shared';
import { formatRecurringCount } from '../lib/describe-forecast';
import { CardsGroup } from './CardsGroup';
import { RecurringGroup } from './RecurringGroup';

const ESTIMATED_PREFIX = '≈ ';

/** The open month split into cards, fixed and estimated, each with its subtotal. */
export function ForecastMonthGroups({ month }: { month: ForecastMonthResponse }) {
  const { fixed, estimated } = month;
  return (
    <div className="flex flex-col gap-4 pt-1">
      {month.cards.bills.length > 0 && (
        <CardsGroup cards={month.cards} installments={month.installments} />
      )}
      {fixed.names.length > 0 && (
        <RecurringGroup
          part="fixed"
          amount={formatMoney(fixed.totalCents)}
          count={formatRecurringCount(fixed.names.length)}
          names={fixed.names}
        />
      )}
      {estimated.names.length > 0 && (
        <RecurringGroup
          part="estimated"
          amount={`${ESTIMATED_PREFIX}${formatMoney(estimated.totalCents)}`}
          count={`${formatRecurringCount(estimated.names.length)}, pela média`}
          names={estimated.names}
        />
      )}
    </div>
  );
}
