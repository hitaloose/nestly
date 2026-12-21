import { CalendarDate } from '../../../shared/domain/calendar-date';
import { CHARGE_WINDOW_DAYS, ChargeableEntry } from './match-card-charges';

/**
 * Whether an open bill only waits for the card to be charged, with nothing for the user to do.
 * While the merchant is unknown, the user has to link the first charge right after the charge day.
 */
export function isAwaitingCharge(
  { entry, expense }: ChargeableEntry,
  today: CalendarDate,
): boolean {
  if (entry.isSettled || entry.autoLinkBlocked || expense.cardCharge === null) {
    return false;
  }
  const chargeDay = CalendarDate.parse(expense.dueDay.dueDateIn(entry.month));
  const daysToWait = expense.cardCharge.merchantName === null ? 0 : CHARGE_WINDOW_DAYS;
  return !chargeDay.isBefore(today) || today.daysApartFrom(chargeDay) <= daysToWait;
}
