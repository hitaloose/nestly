import { Inject, Injectable } from '@nestjs/common';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { BillingCycle } from '../domain/billing-cycle';
import { InvalidBillingCycleError } from '../domain/card-bill-errors';
import { CardBillingInput, IncomingBill } from './record-card-billing.command';
import {
  BILLING_CYCLE_READER,
  BILLING_CYCLE_WRITER,
  BillingCycleReader,
  BillingCycleWriter,
} from './ports/billing-cycle.repository';

/**
 * Keeps the latest cycle the bank sent for each card. Some banks send no closing date with the
 * card, so the dates of its latest closed bill stand in for it.
 */
@Injectable()
export class CardCycleKeeper {
  constructor(
    @Inject(BILLING_CYCLE_READER) private readonly reader: BillingCycleReader,
    @Inject(BILLING_CYCLE_WRITER) private readonly writer: BillingCycleWriter,
  ) {}

  async refresh(accountId: string, input: CardBillingInput): Promise<BillingCycle | null> {
    const cycle = cycleOfCard(input) ?? cycleOfLatestClosedBill(input.bills);
    if (!cycle) {
      return (await this.reader.findAll()).get(accountId) ?? null;
    }
    await this.writer.save(accountId, cycle);
    return cycle;
  }
}

function cycleOfCard({ billingCycle }: CardBillingInput): BillingCycle | null {
  return billingCycle ? toBillingCycle(billingCycle.closeDate, billingCycle.dueDate) : null;
}

function cycleOfLatestClosedBill(bills: readonly IncomingBill[]): BillingCycle | null {
  const latest = bills
    .filter((bill) => bill.closingDate !== null)
    .reduce<IncomingBill | null>(
      (found, bill) => (found === null || bill.dueDate > found.dueDate ? bill : found),
      null,
    );
  return latest?.closingDate ? toBillingCycle(latest.closingDate, latest.dueDate) : null;
}

// Odd dates from the bank must not fail the sync; the cycle already known stays.
function toBillingCycle(closeDate: string, dueDate: string): BillingCycle | null {
  try {
    return BillingCycle.fromDates(CalendarDate.parse(closeDate), CalendarDate.parse(dueDate));
  } catch (error) {
    if (error instanceof InvalidBillingCycleError) {
      return null;
    }
    throw error;
  }
}
