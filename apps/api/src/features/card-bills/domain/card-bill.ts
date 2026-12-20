import { CardBillStatus, YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Money } from '../../../shared/domain/money';
import { BillingCycle } from './billing-cycle';

/** What the bank reports about a bill it already closed. */
export interface ClosedBillFacts {
  pluggyBillId: string;
  dueDate: CalendarDate;
  closingDate: CalendarDate | null;
  total: Money;
  paid: Money;
}

export interface CardBillProps {
  id: string;
  accountId: string;
  /** The month the bill is due. */
  month: YearMonth;
  closingDate: CalendarDate | null;
  dueDate: CalendarDate | null;
  pluggyBillId: string | null;
  total: Money | null;
  paid: Money | null;
}

export interface OpenCardBillProps {
  id: string;
  accountId: string;
  month: YearMonth;
  cycle: BillingCycle | null;
}

export class CardBill {
  private constructor(private props: CardBillProps) {}

  // The app opens a bill before the bank closes it, so purchases have somewhere to go.
  static open({ id, accountId, month, cycle }: OpenCardBillProps): CardBill {
    return new CardBill({
      id,
      accountId,
      month,
      ...datesFromCycle(month, cycle),
      pluggyBillId: null,
      total: null,
      paid: null,
    });
  }

  static restore(props: CardBillProps): CardBill {
    return new CardBill({ ...props });
  }

  get id(): string {
    return this.props.id;
  }

  get accountId(): string {
    return this.props.accountId;
  }

  get month(): YearMonth {
    return this.props.month;
  }

  get closingDate(): CalendarDate | null {
    return this.props.closingDate;
  }

  get dueDate(): CalendarDate | null {
    return this.props.dueDate;
  }

  get pluggyBillId(): string | null {
    return this.props.pluggyBillId;
  }

  /** The total the bank charged; null while the bank has not closed the bill. */
  get total(): Money | null {
    return this.props.total;
  }

  get paid(): Money | null {
    return this.props.paid;
  }

  get isConfirmed(): boolean {
    return this.props.pluggyBillId !== null;
  }

  confirm(facts: ClosedBillFacts): void {
    this.props = {
      ...this.props,
      pluggyBillId: facts.pluggyBillId,
      dueDate: facts.dueDate,
      closingDate: facts.closingDate ?? this.props.closingDate,
      total: facts.total,
      paid: facts.paid,
    };
  }

  // Once the bank closed the bill, its own dates are the true ones.
  followCycle(cycle: BillingCycle): void {
    if (this.isConfirmed) {
      return;
    }
    this.props = { ...this.props, ...datesFromCycle(this.props.month, cycle) };
  }

  statusOn(today: CalendarDate): CardBillStatus {
    if (this.isConfirmed) {
      return this.isPaid() ? 'paid' : 'closed';
    }
    return this.hasClosedBy(today) ? 'closed' : 'open';
  }

  toProps(): CardBillProps {
    return { ...this.props };
  }

  private isPaid(): boolean {
    const { total, paid } = this.props;
    return total !== null && paid !== null && !paid.isLessThan(total);
  }

  private hasClosedBy(today: CalendarDate): boolean {
    const { closingDate } = this.props;
    return closingDate !== null && !today.isBefore(closingDate);
  }
}

function datesFromCycle(
  month: YearMonth,
  cycle: BillingCycle | null,
): Pick<CardBillProps, 'closingDate' | 'dueDate'> {
  if (!cycle) {
    return { closingDate: null, dueDate: null };
  }
  return { closingDate: cycle.closingDateOf(month), dueDate: cycle.dueDateOf(month) };
}
