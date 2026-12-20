import { Inject, Injectable } from '@nestjs/common';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { BillingCycle } from '../domain/billing-cycle';
import { InvalidBillingCycleError } from '../domain/card-bill-errors';
import { CardBillingInput } from './record-card-billing.command';
import {
  BILLING_CYCLE_READER,
  BILLING_CYCLE_WRITER,
  BillingCycleReader,
  BillingCycleWriter,
} from './ports/billing-cycle.repository';

/** Keeps the latest cycle the bank sent for each card. */
@Injectable()
export class CardCycleKeeper {
  constructor(
    @Inject(BILLING_CYCLE_READER) private readonly reader: BillingCycleReader,
    @Inject(BILLING_CYCLE_WRITER) private readonly writer: BillingCycleWriter,
  ) {}

  async refresh(
    accountId: string,
    incoming: CardBillingInput['billingCycle'],
  ): Promise<BillingCycle | null> {
    const cycle = incoming ? toBillingCycle(incoming) : null;
    if (!cycle) {
      return (await this.reader.findAll()).get(accountId) ?? null;
    }
    await this.writer.save(accountId, cycle);
    return cycle;
  }
}

// Odd dates from the bank must not fail the sync; the cycle already known stays.
function toBillingCycle(
  incoming: NonNullable<CardBillingInput['billingCycle']>,
): BillingCycle | null {
  try {
    return BillingCycle.fromDates(
      CalendarDate.parse(incoming.closeDate),
      CalendarDate.parse(incoming.dueDate),
    );
  } catch (error) {
    if (error instanceof InvalidBillingCycleError) {
      return null;
    }
    throw error;
  }
}
