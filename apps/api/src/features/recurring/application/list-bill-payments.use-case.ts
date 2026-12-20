import { Inject, Injectable } from '@nestjs/common';
import { MonthlyEntry } from '../domain/monthly-entry';
import { RecurringExpense } from '../domain/recurring-expense';
import { MONTHLY_ENTRY_READER, MonthlyEntryReader } from './ports/monthly-entry.reader';
import { RECURRING_EXPENSE_READER, RecurringExpenseReader } from './ports/recurring-expense.reader';

export interface BillPayment {
  transactionId: string;
  monthlyEntryId: string;
  /** Name of the recurring expense the purchase paid. */
  name: string;
}

/** Which of the given purchases paid a bill: the budget leaves those out and counts the bill. */
@Injectable()
export class ListBillPaymentsUseCase {
  constructor(
    @Inject(MONTHLY_ENTRY_READER) private readonly entries: MonthlyEntryReader,
    @Inject(RECURRING_EXPENSE_READER) private readonly expenses: RecurringExpenseReader,
  ) {}

  async execute(transactionIds: readonly string[]): Promise<BillPayment[]> {
    const paidEntries = await this.entries.findByPaidTransactionIds(transactionIds);
    if (paidEntries.length === 0) {
      return [];
    }
    const expensesById = await this.findExpensesById();
    return paidEntries.flatMap((entry) => toBillPayment(entry, expensesById));
  }

  private async findExpensesById(): Promise<Map<string, RecurringExpense>> {
    const expenses = await this.expenses.findAll();
    return new Map(expenses.map((expense) => [expense.id, expense]));
  }
}

function toBillPayment(
  entry: MonthlyEntry,
  expensesById: ReadonlyMap<string, RecurringExpense>,
): BillPayment[] {
  const expense = expensesById.get(entry.recurringExpenseId);
  if (!expense || entry.paidByTransactionId === null) {
    return [];
  }
  return [
    {
      transactionId: entry.paidByTransactionId,
      monthlyEntryId: entry.id,
      name: expense.name.value,
    },
  ];
}
