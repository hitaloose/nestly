import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { BillingCycle } from './billing-cycle';

/** What the bank tells about the bill of a card purchase. */
export interface PurchaseBilling {
  billId: string | null;
  billForecastMonth: YearMonth | null;
  occurredOn: CalendarDate;
}

export interface CardBillingContext {
  monthsByPluggyBillId: ReadonlyMap<string, YearMonth>;
  cycle: BillingCycle | null;
}

/** The month of the bill a card purchase belongs to, trusting the bank before the card cycle. */
export function billMonthOfPurchase(
  purchase: PurchaseBilling,
  context: CardBillingContext,
): YearMonth | null {
  const postedMonth = purchase.billId ? context.monthsByPluggyBillId.get(purchase.billId) : null;
  if (postedMonth) {
    return postedMonth;
  }
  if (purchase.billForecastMonth) {
    return purchase.billForecastMonth;
  }
  return context.cycle ? context.cycle.billMonthOf(purchase.occurredOn) : null;
}
