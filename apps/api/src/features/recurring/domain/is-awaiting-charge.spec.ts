import { CalendarDate } from '../../../shared/domain/calendar-date';
import {
  aCardSubscription,
  aMonthlyEntry,
  aRecurringExpense,
  NUBANK_CARD_ID,
} from '../testing/recurring-builders';
import { isAwaitingCharge } from './is-awaiting-charge';

// The subscription is charged on the 10th.
const on = (day: string) => CalendarDate.parse(day);

describe('isAwaitingCharge', () => {
  it('waits for the card until 10 days after the charge day', () => {
    const chargeable = { entry: aMonthlyEntry(), expense: aCardSubscription() };

    expect(isAwaitingCharge(chargeable, on('2026-12-01'))).toBe(true);
    expect(isAwaitingCharge(chargeable, on('2026-12-20'))).toBe(true);
    expect(isAwaitingCharge(chargeable, on('2026-12-21'))).toBe(false);
  });

  it('waits only until the charge day while the merchant is unknown', () => {
    const cardCharge = { accountId: NUBANK_CARD_ID, merchantName: null };
    const chargeable = { entry: aMonthlyEntry(), expense: aCardSubscription({ cardCharge }) };

    expect(isAwaitingCharge(chargeable, on('2026-12-10'))).toBe(true);
    expect(isAwaitingCharge(chargeable, on('2026-12-11'))).toBe(false);
  });

  it.each([
    ['is settled', { actualCents: 4490 }],
    ['had its purchase taken off by the user', { autoLinkBlocked: true }],
  ])('waits for nothing when the bill %s', (_reason, overrides) => {
    const chargeable = { entry: aMonthlyEntry(overrides), expense: aCardSubscription() };

    expect(isAwaitingCharge(chargeable, on('2026-12-01'))).toBe(false);
  });

  it('waits for nothing when the expense is not charged to a card', () => {
    const chargeable = { entry: aMonthlyEntry(), expense: aRecurringExpense() };

    expect(isAwaitingCharge(chargeable, on('2026-12-01'))).toBe(false);
  });
});
