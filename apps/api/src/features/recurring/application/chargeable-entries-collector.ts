import { Inject, Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import { currentMonthOf } from '../../../shared/domain/current-month';
import { ChargeableEntry } from '../domain/match-card-charges';
import { RecurringExpense } from '../domain/recurring-expense';
import { chargeMonthsUntil } from './charge-months';
import { MonthEntriesProvider } from './month-entries-provider';
import { RECURRING_EXPENSE_READER, RecurringExpenseReader } from './ports/recurring-expense.reader';

/** The recent bills of the expenses charged to a card, generating those still missing. */
@Injectable()
export class ChargeableEntriesCollector {
  constructor(
    @Inject(RECURRING_EXPENSE_READER) private readonly expenses: RecurringExpenseReader,
    private readonly monthEntries: MonthEntriesProvider,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async collect(): Promise<ChargeableEntry[]> {
    const expenses = await this.expenses.findAll();
    const onCard = expenses.filter((expense) => expense.cardCharge !== null);
    const collected: ChargeableEntry[] = [];
    // One month at a time: an estimated bill averages the months before it.
    for (const month of chargeMonthsUntil(currentMonthOf(this.clock))) {
      collected.push(...(await this.collectMonth(month, onCard)));
    }
    return collected;
  }

  private async collectMonth(
    month: YearMonth,
    expenses: readonly RecurringExpense[],
  ): Promise<ChargeableEntry[]> {
    const active = expenses.filter((expense) => expense.isActiveIn(month));
    if (active.length === 0) {
      return [];
    }
    const { entries } = await this.monthEntries.entriesFor(month, active);
    return active.flatMap((expense) =>
      entries
        .filter((entry) => entry.recurringExpenseId === expense.id)
        .map((entry) => ({ entry, expense })),
    );
  }
}
