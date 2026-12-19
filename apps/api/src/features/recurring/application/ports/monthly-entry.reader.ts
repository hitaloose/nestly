import { YearMonth } from '@nestly/shared';
import { MonthlyEntry } from '../../domain/monthly-entry';

export const MONTHLY_ENTRY_READER = Symbol('MonthlyEntryReader');

export interface MonthlyEntryReader {
  findById(id: string): Promise<MonthlyEntry | null>;
  findByMonth(month: YearMonth): Promise<MonthlyEntry[]>;
  findByRecurringExpenses(recurringExpenseIds: readonly string[]): Promise<MonthlyEntry[]>;
  findByPaidTransactionIds(transactionIds: readonly string[]): Promise<MonthlyEntry[]>;
}
