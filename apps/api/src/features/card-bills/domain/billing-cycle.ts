import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { InvalidBillingCycleError } from './card-bill-errors';

const LATEST_DUE_MONTH_AFTER_CLOSING = 1;

export interface BillingCycleProps {
  closingDay: number;
  dueDay: number;
  /** 0 when the bill is due in the month it closes, 1 when in the following one. */
  monthsFromClosingToDue: number;
}

/** When a card's bills close and fall due; a bill is named after the month it is due. */
export class BillingCycle {
  private constructor(private readonly props: BillingCycleProps) {}

  static fromDates(closeDate: CalendarDate, dueDate: CalendarDate): BillingCycle {
    const monthsFromClosingToDue = dueDate.yearMonth.compareTo(closeDate.yearMonth);
    if (dueDate.isBefore(closeDate) || !isSupportedGap(monthsFromClosingToDue)) {
      throw new InvalidBillingCycleError(closeDate.value, dueDate.value);
    }
    return new BillingCycle({
      closingDay: closeDate.day,
      dueDay: dueDate.day,
      monthsFromClosingToDue,
    });
  }

  static restore(props: BillingCycleProps): BillingCycle {
    return new BillingCycle({ ...props });
  }

  closingDateOf(billMonth: YearMonth): CalendarDate {
    return CalendarDate.inMonth(this.closingMonthOf(billMonth), this.props.closingDay);
  }

  dueDateOf(billMonth: YearMonth): CalendarDate {
    return CalendarDate.inMonth(billMonth, this.props.dueDay);
  }

  // A purchase on the closing day itself already goes to the next bill.
  billMonthOf(purchasedOn: CalendarDate): YearMonth {
    const closingThisMonth = CalendarDate.inMonth(purchasedOn.yearMonth, this.props.closingDay);
    const closingMonth = purchasedOn.isBefore(closingThisMonth)
      ? purchasedOn.yearMonth
      : purchasedOn.yearMonth.next();
    return closingMonth.plusMonths(this.props.monthsFromClosingToDue);
  }

  toProps(): BillingCycleProps {
    return { ...this.props };
  }

  private closingMonthOf(billMonth: YearMonth): YearMonth {
    return billMonth.plusMonths(-this.props.monthsFromClosingToDue);
  }
}

function isSupportedGap(months: number): boolean {
  return months >= 0 && months <= LATEST_DUE_MONTH_AFTER_CLOSING;
}
