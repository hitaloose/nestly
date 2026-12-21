import { YearMonth } from '@nestly/shared';
import { BilledInstallment } from './installment-plan';
import { placeInstallments } from './place-installments';

// These plans only group the installments and are thrown away.
const UNSAVED_PLAN_ID = 'unsaved';

/** An installment in the bill month the bank tells, right or wrong. */
export interface DatedInstallment extends BilledInstallment {
  /** true once the bank put it in a closed bill, which is never wrong. */
  posted: boolean;
}

/**
 * The bill month of each installment, by transaction. The bank's forecast for a purchase made on
 * the closing day puts two installments in one bill and skips another, so the ones it has not
 * posted yet are counted, one a month, from an installment of the same purchase it is sure about.
 */
export function alignInstallmentMonths(
  installments: readonly DatedInstallment[],
): Map<string, YearMonth> {
  const months = new Map(
    installments.map(({ transactionId, billMonth }) => [transactionId, billMonth]),
  );
  for (const purchase of groupByPurchase(installments)) {
    const reference = referenceOf(purchase);
    purchase
      .filter(({ posted }) => !posted)
      .forEach((pending) =>
        months.set(pending.transactionId, monthCountedFrom(reference, pending.number)),
      );
  }
  return months;
}

// Without the purchase date, installments are only told apart by the very months to be aligned.
function groupByPurchase(installments: readonly DatedInstallment[]): DatedInstallment[][] {
  const dated = installments.filter(({ purchasedOn }) => Boolean(purchasedOn));
  const byTransactionId = new Map(dated.map((line) => [line.transactionId, line]));
  return placeInstallments([], dated, () => UNSAVED_PLAN_ID).map((plan) =>
    plan.transactionIds.map((transactionId) => byTransactionId.get(transactionId)!),
  );
}

/** The latest posted installment or, before any is posted, the first one; they come by number. */
function referenceOf(purchase: readonly DatedInstallment[]): DatedInstallment {
  const latestPosted = purchase.filter(({ posted }) => posted).at(-1);
  return latestPosted ?? purchase[0]!;
}

function monthCountedFrom(reference: DatedInstallment, number: number): YearMonth {
  return reference.billMonth.plusMonths(number - reference.number);
}
