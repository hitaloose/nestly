import { Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { ListBillPaymentsUseCase } from '../../../recurring/application/list-bill-payments.use-case';
import {
  ListMonthlyEntriesUseCase,
  MonthlyBill,
} from '../../../recurring/application/list-monthly-entries.use-case';
import { BillPaymentReader } from '../../application/ports/bill-payment.reader';
import { ForecastRecurringReader } from '../../application/ports/forecast-recurring.reader';
import { RecurringCharge } from '../../domain/forecast-sources';

/** Reads the month's recurring entries through the use case the recurring feature exports. */
@Injectable()
export class RecurringForecastReader implements ForecastRecurringReader {
  constructor(private readonly listMonthlyEntries: ListMonthlyEntriesUseCase) {}

  async chargesOf(month: YearMonth): Promise<RecurringCharge[]> {
    return (await this.listMonthlyEntries.execute(month)).bills.map(toRecurringCharge);
  }
}

/** Reads which purchases paid a bill through the use case the recurring feature exports. */
@Injectable()
export class RecurringBillPaymentReader implements BillPaymentReader {
  constructor(private readonly listBillPayments: ListBillPaymentsUseCase) {}

  async paidAmong(transactionIds: readonly string[]): Promise<string[]> {
    if (transactionIds.length === 0) {
      return [];
    }
    const payments = await this.listBillPayments.execute(transactionIds);
    return payments.map((payment) => payment.transactionId);
  }
}

function toRecurringCharge(bill: MonthlyBill): RecurringCharge {
  return {
    name: bill.expense.name.value,
    kind: bill.expense.kind,
    amount: bill.entry.amountToCount,
    dueDate: bill.dueDate,
  };
}
