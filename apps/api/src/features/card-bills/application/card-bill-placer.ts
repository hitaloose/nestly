import { Inject, Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { randomUUID } from 'node:crypto';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Money } from '../../../shared/domain/money';
import { alignInstallmentMonths, DatedInstallment } from '../domain/align-installment-months';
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
import { toBilledInstallment } from './to-billed-installment';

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

interface DatedPurchase {
  purchase: CardPurchase;
  month: YearMonth;
  /** true when the bank put it in a bill it already closed. */
  posted: boolean;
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
    const dated = input.purchases.flatMap((purchase) => dateByBank(book, input.cycle, purchase));
    const placed = alignInstallments(dated).map(({ purchase, month }) => ({
      purchase,
      bill: book.billFor(month),
    }));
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

function dateByBank(
  book: CardBillBook,
  cycle: BillingCycle | null,
  { purchase, billing }: PurchaseWithBilling,
): DatedPurchase[] {
  const { monthsByPluggyBillId } = book;
  const month = billMonthOfPurchase(
    {
      billId: billing.billId,
      billForecastMonth: billing.billForecastMonth
        ? YearMonth.parse(billing.billForecastMonth)
        : null,
      occurredOn: purchase.occurredOn,
    },
    { monthsByPluggyBillId, cycle },
  );
  const posted = billing.billId !== null && monthsByPluggyBillId.has(billing.billId);
  return month ? [{ purchase, month, posted }] : [];
}

function alignInstallments(purchases: readonly DatedPurchase[]): DatedPurchase[] {
  const months = alignInstallmentMonths(purchases.flatMap(toDatedInstallment));
  return purchases.map((dated) => ({
    ...dated,
    month: months.get(dated.purchase.id) ?? dated.month,
  }));
}

function toDatedInstallment({ purchase, month, posted }: DatedPurchase): DatedInstallment[] {
  const installment = toBilledInstallment(purchase, month);
  return installment ? [{ ...installment, posted }] : [];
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
