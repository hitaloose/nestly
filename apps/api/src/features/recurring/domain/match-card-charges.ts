import { CalendarDate } from '../../../shared/domain/calendar-date';
import { isSameMerchant, toMerchantKey } from '../../../shared/domain/merchant-key';
import { MonthlyEntry } from './monthly-entry';
import { CardPurchase, isSingleCharge } from './payment-purchase';
import { RecurringExpense } from './recurring-expense';

/** A charge this far from the expected amount is still the same bill, such as after a raise. */
const AMOUNT_TOLERANCE_PERCENTAGE = 30;
const FULL_PERCENTAGE = 100;
/** A charge this many days before or after the charge day still pays that month's bill. */
export const CHARGE_WINDOW_DAYS = 10;

export interface ChargeableEntry {
  entry: MonthlyEntry;
  expense: RecurringExpense;
}

export interface CardChargeMatch<Purchase extends CardPurchase> extends ChargeableEntry {
  purchase: Purchase;
}

/**
 * Finds the card purchase that charged each bill: the closest amount first, then the closest day.
 * A purchase pays one bill only, and a bill the user unlinked is left to the user.
 */
export function matchCardCharges<Purchase extends CardPurchase>(
  chargeables: readonly ChargeableEntry[],
  purchases: readonly Purchase[],
): CardChargeMatch<Purchase>[] {
  const possible = chargeables
    .filter(({ entry }) => entry.paidByTransactionId === null && !entry.autoLinkBlocked)
    .flatMap((chargeable) =>
      purchases
        .filter((purchase) => isChargeOf(chargeable, purchase))
        .map((purchase) => ({ ...chargeable, purchase })),
    )
    .sort(compareLikelihood);
  return withoutRepeats(possible);
}

function isChargeOf({ entry, expense }: ChargeableEntry, purchase: CardPurchase): boolean {
  return (
    isSingleCharge(purchase) &&
    isMadeByMerchantOf(expense, purchase) &&
    isNearExpectedAmount(entry, purchase) &&
    daysFromChargeDay({ entry, expense, purchase }) <= CHARGE_WINDOW_DAYS
  );
}

function isMadeByMerchantOf({ cardCharge }: RecurringExpense, purchase: CardPurchase): boolean {
  if (cardCharge === null || cardCharge.merchantName === null) {
    return false;
  }
  return (
    purchase.accountId === cardCharge.accountId &&
    isSameMerchant(toMerchantKey(purchase.displayName), toMerchantKey(cardCharge.merchantName))
  );
}

function isNearExpectedAmount(entry: MonthlyEntry, purchase: CardPurchase): boolean {
  return (
    amountDistance({ entry, purchase }) * FULL_PERCENTAGE <=
    entry.expected.cents * AMOUNT_TOLERANCE_PERCENTAGE
  );
}

function compareLikelihood(
  first: CardChargeMatch<CardPurchase>,
  second: CardChargeMatch<CardPurchase>,
): number {
  return (
    amountDistance(first) - amountDistance(second) ||
    daysFromChargeDay(first) - daysFromChargeDay(second)
  );
}

function amountDistance({
  entry,
  purchase,
}: Pick<CardChargeMatch<CardPurchase>, 'entry' | 'purchase'>): number {
  return Math.abs(purchase.amount.cents - entry.expected.cents);
}

function daysFromChargeDay({ entry, expense, purchase }: CardChargeMatch<CardPurchase>): number {
  const chargeDay = CalendarDate.parse(expense.dueDay.dueDateIn(entry.month));
  return chargeDay.daysApartFrom(CalendarDate.parse(purchase.occurredOn));
}

function withoutRepeats<Purchase extends CardPurchase>(
  likeliestFirst: readonly CardChargeMatch<Purchase>[],
): CardChargeMatch<Purchase>[] {
  const taken = new Set<string>();
  return likeliestFirst.filter(({ entry, purchase }) => {
    if (taken.has(entry.id) || taken.has(purchase.id)) {
      return false;
    }
    taken.add(entry.id).add(purchase.id);
    return true;
  });
}
