import { Inject, Injectable } from '@nestjs/common';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import { Money } from '../../../shared/domain/money';
import { Category } from '../../categories/domain/category';
import { expectedAmountFor } from '../domain/expected-amount-for';
import { MonthlyEntry } from '../domain/monthly-entry';
import { RecurringExpense } from '../domain/recurring-expense';
import { CategoriesById, categoryFrom } from './categories-by-id';
import { currentMonthOf } from '../../../shared/domain/current-month';
import { MONTHLY_ENTRY_READER, MonthlyEntryReader } from './ports/monthly-entry.reader';
import { cardOf } from './card-of';
import {
  RECURRING_CARD_READER,
  RecurringCard,
  RecurringCardReader,
} from './ports/recurring-card.reader';

const RECENT_SETTLEMENTS = 3;

export interface RecurringExpenseOverview {
  expense: RecurringExpense;
  category: Category;
  /** Fixed: the value in force this month. Estimated: the average expected this month. */
  currentAmount: Money;
  /** The card it is charged to, if any. */
  card: RecurringCard | null;
  /** Oldest first. */
  recentSettlements: MonthlyEntry[];
}

@Injectable()
export class RecurringOverviewBuilder {
  constructor(
    @Inject(MONTHLY_ENTRY_READER) private readonly entries: MonthlyEntryReader,
    @Inject(CLOCK) private readonly clock: Clock,
    @Inject(RECURRING_CARD_READER) private readonly cards: RecurringCardReader,
  ) {}

  async build(
    expenses: readonly RecurringExpense[],
    categories: CategoriesById,
  ): Promise<RecurringExpenseOverview[]> {
    const history = await this.entries.findByRecurringExpenses(
      expenses.map((expense) => expense.id),
    );
    const cards = await this.cards.findAll();
    const currentMonth = currentMonthOf(this.clock);
    return expenses.map((expense) => {
      const ownHistory = history.filter((entry) => entry.recurringExpenseId === expense.id);
      return {
        expense,
        category: categoryFrom(categories, expense.categoryId),
        currentAmount: expectedAmountFor(expense, currentMonth, ownHistory),
        card: cardOf(expense, cards),
        recentSettlements: latestSettlements(ownHistory),
      };
    });
  }
}

function latestSettlements(history: readonly MonthlyEntry[]): MonthlyEntry[] {
  return history
    .filter((entry) => entry.isSettled)
    .sort((first, second) => first.month.compareTo(second.month))
    .slice(-RECENT_SETTLEMENTS);
}
