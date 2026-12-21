import { Inject, Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { MONTHLY_ENTRY_READER, MonthlyEntryReader } from './ports/monthly-entry.reader';
import {
  PAYMENT_PURCHASE_READER,
  PaymentPurchaseDetails,
  PaymentPurchaseReader,
} from './ports/payment-purchase.reader';

/** Finds the purchases that may pay the bills of some months and do not pay any bill yet. */
@Injectable()
export class UnlinkedPurchasesFinder {
  constructor(
    @Inject(PAYMENT_PURCHASE_READER) private readonly purchases: PaymentPurchaseReader,
    @Inject(MONTHLY_ENTRY_READER) private readonly entries: MonthlyEntryReader,
  ) {}

  async findAround(billMonths: readonly YearMonth[]): Promise<PaymentPurchaseDetails[]> {
    const purchases = await this.purchases.findInMonths(withNeighbors(billMonths));
    const paidEntries = await this.entries.findByPaidTransactionIds(purchases.map(({ id }) => id));
    const linkedIds = new Set(paidEntries.map((paid) => paid.paidByTransactionId));
    return purchases.filter((purchase) => !linkedIds.has(purchase.id));
  }
}

// A bill is often paid a few days early or late, in the month before or after it.
function withNeighbors(months: readonly YearMonth[]): YearMonth[] {
  const byValue = new Map<string, YearMonth>();
  for (const month of months) {
    for (const neighbor of [month.previous(), month, month.next()]) {
      byValue.set(neighbor.toString(), neighbor);
    }
  }
  return [...byValue.values()];
}
