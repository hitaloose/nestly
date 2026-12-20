import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { BillPaymentReader } from '../application/ports/bill-payment.reader';
import { ForecastCardBillReader } from '../application/ports/forecast-card-bill.reader';
import { ForecastRecurringReader } from '../application/ports/forecast-recurring.reader';
import { PlannedBudgetReader } from '../application/ports/planned-budget.reader';
import { ForecastBill, RecurringCharge } from '../domain/forecast-sources';

export class InMemoryForecastCardBillReader implements ForecastCardBillReader {
  private readonly billsByMonth = new Map<string, ForecastBill[]>();

  setBills(month: string, bills: ForecastBill[]): void {
    this.billsByMonth.set(month, bills);
  }

  async billsOf(month: YearMonth): Promise<ForecastBill[]> {
    return this.billsByMonth.get(month.toString()) ?? [];
  }
}

export class InMemoryForecastRecurringReader implements ForecastRecurringReader {
  private readonly chargesByMonth = new Map<string, RecurringCharge[]>();

  setCharges(month: string, charges: RecurringCharge[]): void {
    this.chargesByMonth.set(month, charges);
  }

  async chargesOf(month: YearMonth): Promise<RecurringCharge[]> {
    return this.chargesByMonth.get(month.toString()) ?? [];
  }
}

export class InMemoryBillPaymentReader implements BillPaymentReader {
  private readonly paidIds = new Set<string>();

  markPaid(transactionId: string): void {
    this.paidIds.add(transactionId);
  }

  async paidAmong(transactionIds: readonly string[]): Promise<string[]> {
    return transactionIds.filter((id) => this.paidIds.has(id));
  }
}

export class InMemoryPlannedBudgetReader implements PlannedBudgetReader {
  private planned: Money | null = null;

  setPlanned(planned: Money | null): void {
    this.planned = planned;
  }

  async plannedIn(): Promise<Money | null> {
    return this.planned;
  }
}
