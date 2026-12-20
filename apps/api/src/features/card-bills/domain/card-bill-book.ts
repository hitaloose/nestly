import { YearMonth } from '@nestly/shared';
import { BillingCycle } from './billing-cycle';
import { CardBill, ClosedBillFacts } from './card-bill';

export interface CardBillBookProps {
  accountId: string;
  cycle: BillingCycle | null;
  bills: readonly CardBill[];
  newBillId: () => string;
}

/** The bills of one card, one per month. */
export class CardBillBook {
  private readonly billsByMonth: Map<string, CardBill>;

  constructor(private readonly props: CardBillBookProps) {
    this.billsByMonth = new Map(props.bills.map((bill) => [bill.month.toString(), bill]));
  }

  get bills(): CardBill[] {
    return [...this.billsByMonth.values()];
  }

  get monthsByPluggyBillId(): Map<string, YearMonth> {
    return new Map(
      this.bills.flatMap((bill) => (bill.pluggyBillId ? [[bill.pluggyBillId, bill.month]] : [])),
    );
  }

  billFor(month: YearMonth): CardBill {
    const existing = this.billsByMonth.get(month.toString());
    if (existing) {
      return existing;
    }
    const opened = CardBill.open({
      id: this.props.newBillId(),
      accountId: this.props.accountId,
      month,
      cycle: this.props.cycle,
    });
    this.billsByMonth.set(month.toString(), opened);
    return opened;
  }

  confirm(facts: ClosedBillFacts): void {
    this.billFor(facts.dueDate.yearMonth).confirm(facts);
  }

  followCycle(): void {
    const { cycle } = this.props;
    if (!cycle) {
      return;
    }
    this.bills.forEach((bill) => bill.followCycle(cycle));
  }
}
