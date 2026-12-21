import { RecurringCard, RecurringCardReader } from '../application/ports/recurring-card.reader';

export class InMemoryRecurringCardReader implements RecurringCardReader {
  private readonly cards: RecurringCard[] = [];

  add(card: RecurringCard): void {
    this.cards.push(card);
  }

  async findAll(): Promise<RecurringCard[]> {
    return [...this.cards];
  }
}
