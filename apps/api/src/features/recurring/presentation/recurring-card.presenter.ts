import { RecurringCardResponse } from '@nestly/shared';
import { RecurringCard } from '../application/ports/recurring-card.reader';
import { RecurringExpense } from '../domain/recurring-expense';

export function toRecurringCardResponse(
  card: RecurringCard | null,
  expense: RecurringExpense,
): RecurringCardResponse | null {
  return (
    card && {
      accountId: card.id,
      institution: card.institution,
      name: card.name,
      merchantName: expense.cardCharge?.merchantName ?? null,
    }
  );
}
