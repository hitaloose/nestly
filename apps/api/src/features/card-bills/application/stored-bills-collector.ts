import { Inject, Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { CardBill } from '../domain/card-bill';
import { BILL_ASSIGNMENT_READER, BillAssignmentReader } from './ports/bill-assignment.repository';
import { CARD_BILL_READER, CardBillReader } from './ports/card-bill.repository';
import {
  CARD_PURCHASE_READER,
  CardPurchase,
  CardPurchaseReader,
} from './ports/card-purchase.reader';

export interface StoredBill {
  bill: CardBill;
  purchases: CardPurchase[];
}

/** The bills stored for a month, each with the purchases placed in it. */
@Injectable()
export class StoredBillsCollector {
  constructor(
    @Inject(CARD_BILL_READER) private readonly billReader: CardBillReader,
    @Inject(BILL_ASSIGNMENT_READER) private readonly assignmentReader: BillAssignmentReader,
    @Inject(CARD_PURCHASE_READER) private readonly purchaseReader: CardPurchaseReader,
  ) {}

  async inMonth(month: YearMonth): Promise<StoredBill[]> {
    const bills = await this.billReader.findByMonth(month);
    const assignments = await this.assignmentReader.findByBillIds(bills.map((bill) => bill.id));
    const purchases = await this.purchaseReader.findByIds(
      assignments.map((assignment) => assignment.transactionId),
    );
    const purchasesById = new Map(purchases.map((purchase) => [purchase.id, purchase]));
    return bills.map((bill) => ({
      bill,
      purchases: assignments
        .filter((assignment) => assignment.cardBillId === bill.id)
        .flatMap((assignment) => purchasesById.get(assignment.transactionId) ?? []),
    }));
  }
}
