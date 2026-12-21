import { Inject, Injectable } from '@nestjs/common';
import { APP_TIME_ZONE } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import {
  RECURRING_CARD_READER,
  RecurringCard,
  RecurringCardReader,
} from './ports/recurring-card.reader';

/** What tells whether a bill is charged to a card and still waits for the charge. */
export interface CardContext {
  cards: readonly RecurringCard[];
  today: CalendarDate;
}

@Injectable()
export class CardContextLoader {
  constructor(
    @Inject(RECURRING_CARD_READER) private readonly cards: RecurringCardReader,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async load(): Promise<CardContext> {
    return {
      cards: await this.cards.findAll(),
      today: CalendarDate.fromInstant(this.clock.now(), APP_TIME_ZONE),
    };
  }
}
