import { Inject, Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { BillPayment, ListBillPaymentsUseCase } from './list-bill-payments.use-case';
import { PAYMENT_PURCHASE_READER, PaymentPurchaseReader } from './ports/payment-purchase.reader';

/** The purchases made in a month that paid a bill, whatever the month of the bill. */
@Injectable()
export class ListMonthBillPaymentsUseCase {
  constructor(
    @Inject(PAYMENT_PURCHASE_READER) private readonly purchases: PaymentPurchaseReader,
    private readonly listBillPayments: ListBillPaymentsUseCase,
  ) {}

  async execute(month: YearMonth): Promise<BillPayment[]> {
    const purchases = await this.purchases.findInMonths([month]);
    return this.listBillPayments.execute(purchases.map((purchase) => purchase.id));
  }
}
