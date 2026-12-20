import { Inject, Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { randomUUID } from 'node:crypto';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Money } from '../../../shared/domain/money';
import { billMonthOfPurchase } from '../domain/bill-month-of-purchase';
import { BillingCycle } from '../domain/billing-cycle';
import { CardBill, ClosedBillFacts } from '../domain/card-bill';
import { CardBillBook } from '../domain/card-bill-book';
import { CardPurchase } from './ports/card-purchase.reader';
import { BILL_ASSIGNMENT_WRITER, BillAssignmentWriter } from './ports/bill-assignment.repository';
import {
  CARD_BILL_READER,
  CARD_BILL_WRITER,
  CardBillReader,
  CardBillWriter,
} from './ports/card-bill.repository';
import { IncomingBill, IncomingPurchaseBilling } from './record-card-billing.command';

export interface PurchaseWithBilling {
  purchase: CardPurchase;
  billing: IncomingPurchaseBilling;
}

export interface CardBillsToPlace {
  accountId: string;
  cycle: BillingCycle | null;
  bills: readonly IncomingBill[];
  purchases: readonly PurchaseWithBilling[];
}

export interface PlacedPurchase {
  purchase: CardPurchase;
  bill: CardBill;
}

/** Confirms the bills the bank closed and places each purchase in its bill. */
@Injectable()
export class CardBillPlacer {
  constructor(
    @Inject(CARD_BILL_READER) private readonly billReader: CardBillReader,
    @Inject(CARD_BILL_WRITER) private readonly billWriter: CardBillWriter,
    @Inject(BILL_ASSIGNMENT_WRITER) private readonly assignmentWriter: BillAssignmentWriter,
  ) {}

  async place(input: CardBillsToPlace): Promise<PlacedPurchase[]> {
    const book = await this.openBook(input);
    input.bills.forEach((bill) => book.confirm(toClosedBillFacts(bill)));
    book.followCycle();
    const placed = input.purchases.flatMap((purchase) => placeInBook(book, input.cycle, purchase));
    await this.billWriter.saveMany(book.bills);
    await this.assignmentWriter.assignMany(
      placed.map(({ purchase, bill }) => ({ transactionId: purchase.id, cardBillId: bill.id })),
    );
    return placed;
  }

  private async openBook({ accountId, cycle }: CardBillsToPlace): Promise<CardBillBook> {
    const bills = await this.billReader.findByAccountId(accountId);
    return new CardBillBook({ accountId, cycle, bills, newBillId: randomUUID });
  }
}

function placeInBook(
  book: CardBillBook,
  cycle: BillingCycle | null,
  { purchase, billing }: PurchaseWithBilling,
): PlacedPurchase[] {
  const month = billMonthOfPurchase(
    {
      billId: billing.billId,
      billForecastMonth: billing.billForecastMonth
        ? YearMonth.parse(billing.billForecastMonth)
        : null,
      occurredOn: purchase.occurredOn,
    },
    { monthsByPluggyBillId: book.monthsByPluggyBillId, cycle },
  );
  return month ? [{ purchase, bill: book.billFor(month) }] : [];
}

function toClosedBillFacts(bill: IncomingBill): ClosedBillFacts {
  return {
    pluggyBillId: bill.pluggyBillId,
    dueDate: CalendarDate.parse(bill.dueDate),
    closingDate: bill.closingDate ? CalendarDate.parse(bill.closingDate) : null,
    total: Money.fromCents(bill.totalCents),
    paid: Money.fromCents(bill.paidCents),
  };
}
