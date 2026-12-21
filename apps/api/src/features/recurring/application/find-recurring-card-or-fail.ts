import { RecurringCardNotFoundError } from '../domain/recurring-errors';
import { RecurringCard, RecurringCardReader } from './ports/recurring-card.reader';

export async function findRecurringCardOrFail(
  reader: RecurringCardReader,
  accountId: string,
): Promise<RecurringCard> {
  const card = (await reader.findAll()).find(({ id }) => id === accountId);
  if (!card) {
    throw new RecurringCardNotFoundError(accountId);
  }
  return card;
}
