import { Inject, Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { ForecastBill, RecurringCharge } from '../domain/forecast-sources';
import { BILL_PAYMENT_READER, BillPaymentReader } from './ports/bill-payment.reader';
import {
  FORECAST_CARD_BILL_READER,
  ForecastCardBillReader,
} from './ports/forecast-card-bill.reader';
import {
  FORECAST_RECURRING_READER,
  ForecastRecurringReader,
} from './ports/forecast-recurring.reader';

export interface MonthForecastSources {
  bills: ForecastBill[];
  recurringCharges: RecurringCharge[];
  /** Purchases in the bills that paid a monthly entry. */
  paidPurchaseIds: Set<string>;
}

/** The card bills and recurring charges of a month, and which bill purchases paid an entry. */
@Injectable()
export class MonthForecastSourcesCollector {
  constructor(
    @Inject(FORECAST_CARD_BILL_READER) private readonly cardBills: ForecastCardBillReader,
    @Inject(FORECAST_RECURRING_READER) private readonly recurring: ForecastRecurringReader,
    @Inject(BILL_PAYMENT_READER) private readonly payments: BillPaymentReader,
  ) {}

  async collect(month: YearMonth): Promise<MonthForecastSources> {
    const [bills, recurringCharges] = await Promise.all([
      this.cardBills.billsOf(month),
      this.recurring.chargesOf(month),
    ]);
    const paidPurchaseIds = new Set(await this.payments.paidAmong(purchaseIdsOf(bills)));
    return { bills, recurringCharges, paidPurchaseIds };
  }
}

function purchaseIdsOf(bills: readonly ForecastBill[]): string[] {
  return bills.flatMap((bill) => bill.purchases.map((purchase) => purchase.transactionId));
}
