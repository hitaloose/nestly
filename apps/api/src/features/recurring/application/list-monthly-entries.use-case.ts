import { Inject, Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { MonthEntriesProvider } from './month-entries-provider';
import { MonthlyBill, MonthlyBillAssembler } from './monthly-bill-assembler';
import { RECURRING_EXPENSE_READER, RecurringExpenseReader } from './ports/recurring-expense.reader';

export type { MonthlyBill } from './monthly-bill-assembler';

export interface MonthBills {
  month: YearMonth;
  bills: MonthlyBill[];
  total: Money;
  openCount: number;
}

@Injectable()
export class ListMonthlyEntriesUseCase {
  constructor(
    @Inject(RECURRING_EXPENSE_READER) private readonly expenses: RecurringExpenseReader,
    private readonly monthEntries: MonthEntriesProvider,
    private readonly billAssembler: MonthlyBillAssembler,
  ) {}

  async execute(month: YearMonth): Promise<MonthBills> {
    const expenses = await this.expenses.findAll();
    const active = expenses.filter((expense) => expense.isActiveIn(month));
    const monthEntries = await this.monthEntries.entriesFor(month, active);
    const bills = sortByDueDate(await this.billAssembler.assemble(monthEntries, expenses));
    return { month, bills, total: totalOf(bills), openCount: openCountOf(bills) };
  }
}

function sortByDueDate(bills: MonthlyBill[]): MonthlyBill[] {
  return [...bills].sort(
    (first, second) =>
      first.dueDate.localeCompare(second.dueDate) ||
      first.expense.name.value.localeCompare(second.expense.name.value, 'pt-BR'),
  );
}

function totalOf(bills: readonly MonthlyBill[]): Money {
  return Money.sum(bills.map((bill) => bill.entry.amountToCount));
}

// A projected month has nothing to settle yet, nor does a bill the card is still to charge.
function openCountOf(bills: readonly MonthlyBill[]): number {
  return bills.filter((bill) => !bill.projected && !bill.awaitingCharge && !bill.entry.isSettled)
    .length;
}
