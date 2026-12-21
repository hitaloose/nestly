import { RecurringExpense } from '../domain/recurring-expense';
import { RecurringCard } from './ports/recurring-card.reader';

/** The card a recurring expense is charged to; null when it is paid some other way. */
export function cardOf(
  expense: RecurringExpense,
  cards: readonly RecurringCard[],
): RecurringCard | null {
  return cards.find((card) => card.id === expense.cardCharge?.accountId) ?? null;
}
