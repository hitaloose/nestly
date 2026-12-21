import { toMerchantKey } from '../../../shared/domain/merchant-key';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { CreatedPurchase, NewPurchase, NewPurchases } from './daily-report';

/** Keeps the message short; the rest is only counted. */
export const REPORT_PURCHASE_LIMIT = 10;

/** The purchases the last sync created, an installment purchase once, newest first. */
export function newPurchasesOf(
  created: readonly CreatedPurchase[],
  syncedAt: Date | null,
): NewPurchases {
  const purchases = firstInstallmentsOf(created).sort(byNewestPurchase);
  return {
    syncedAt,
    count: purchases.length,
    shown: purchases.slice(0, REPORT_PURCHASE_LIMIT).map(toNewPurchase),
    needsReviewCount: purchases.filter(({ needsReview }) => needsReview).length,
  };
}

// The bank sends every installment of a purchase at once, each as its own transaction.
function firstInstallmentsOf(created: readonly CreatedPurchase[]): CreatedPurchase[] {
  const firstByPurchase = new Map<string, CreatedPurchase>();
  created.forEach((purchase, index) => {
    const key = purchaseKeyOf(purchase, index);
    const first = firstByPurchase.get(key);
    if (!first || installmentNumberOf(purchase) < installmentNumberOf(first)) {
      firstByPurchase.set(key, purchase);
    }
  });
  return [...firstByPurchase.values()];
}

function purchaseKeyOf(purchase: CreatedPurchase, index: number): string {
  const { installment, accountId, name, amount } = purchase;
  if (!installment) {
    return `single:${index}`;
  }
  const merchantKey = toMerchantKey(name);
  if (installment.purchasedOn) {
    return `${accountId}|${merchantKey}|${installment.total}|${installment.purchasedOn.value}`;
  }
  return `${accountId}|${merchantKey}|${installment.total}|${amount.cents}`;
}

function installmentNumberOf({ installment }: CreatedPurchase): number {
  return installment?.number ?? 1;
}

function byNewestPurchase(first: CreatedPurchase, second: CreatedPurchase): number {
  return purchaseDateOf(second).value.localeCompare(purchaseDateOf(first).value);
}

function purchaseDateOf({ installment, occurredOn }: CreatedPurchase): CalendarDate {
  return installment?.purchasedOn ?? occurredOn;
}

function toNewPurchase(purchase: CreatedPurchase): NewPurchase {
  const { installment, institution, name, amount, categoryName, needsReview, ignored } = purchase;
  return {
    institution,
    name,
    amount,
    installment: installment && { firstNumber: installment.number, total: installment.total },
    categoryName,
    needsReview,
    ignored,
  };
}
