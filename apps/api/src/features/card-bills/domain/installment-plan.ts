import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Money } from '../../../shared/domain/money';

const FIRST_INSTALLMENT = 1;

/** One installment of a card purchase, placed in the bill it belongs to. */
export interface BilledInstallment {
  transactionId: string;
  accountId: string;
  merchantKey: string;
  displayName: string;
  number: number;
  total: number;
  amount: Money;
  billMonth: YearMonth;
  /** The day of the purchase, when the bank tells it. */
  purchasedOn?: CalendarDate | null;
}

export interface ProjectedInstallment {
  planId: string;
  displayName: string;
  number: number;
  total: number;
  amount: Money;
}

export interface InstallmentPlanProps {
  id: string;
  accountId: string;
  merchantKey: string;
  displayName: string;
  totalInstallments: number;
  amount: Money;
  /** The bill month of the first installment. */
  firstMonth: YearMonth;
  /** The day of the purchase, when the bank tells it. */
  purchasedOn: CalendarDate | null;
  /** The real installments, by installment number. */
  transactionIdsByNumber: ReadonlyMap<number, string>;
}

/**
 * The installments of one purchase. Pluggy has no id that groups them, so they are recognized
 * by card, merchant, number of installments and amount plus the purchase date, when the bank
 * tells it, or else the month of the first one.
 */
export class InstallmentPlan {
  private readonly transactionIdsByNumber: Map<number, string>;

  private constructor(
    private readonly props: Omit<InstallmentPlanProps, 'transactionIdsByNumber'>,
    transactionIdsByNumber: ReadonlyMap<number, string>,
  ) {
    this.transactionIdsByNumber = new Map(transactionIdsByNumber);
  }

  static start(id: string, installment: BilledInstallment): InstallmentPlan {
    const plan = new InstallmentPlan(
      {
        id,
        accountId: installment.accountId,
        merchantKey: installment.merchantKey,
        displayName: installment.displayName,
        totalInstallments: installment.total,
        amount: installment.amount,
        firstMonth: firstMonthOf(installment),
        purchasedOn: installment.purchasedOn ?? null,
      },
      new Map(),
    );
    plan.record(installment);
    return plan;
  }

  static restore({ transactionIdsByNumber, ...props }: InstallmentPlanProps): InstallmentPlan {
    return new InstallmentPlan(props, transactionIdsByNumber);
  }

  get id(): string {
    return this.props.id;
  }

  get accountId(): string {
    return this.props.accountId;
  }

  get firstMonth(): YearMonth {
    return this.props.firstMonth;
  }

  get lastMonth(): YearMonth {
    return this.monthOf(this.props.totalInstallments);
  }

  get transactionIds(): string[] {
    return [...this.transactionIdsByNumber.entries()]
      .sort(([first], [second]) => first - second)
      .map(([, transactionId]) => transactionId);
  }

  includes(installment: BilledInstallment): boolean {
    return (
      installment.accountId === this.props.accountId &&
      installment.total === this.props.totalInstallments &&
      this.isSamePurchase(installment)
    );
  }

  record(installment: BilledInstallment): void {
    this.transactionIdsByNumber.set(installment.number, installment.transactionId);
  }

  release(transactionId: string): void {
    for (const [number, recorded] of this.transactionIdsByNumber) {
      if (recorded === transactionId) {
        this.transactionIdsByNumber.delete(number);
      }
    }
  }

  // A plan without any real installment left (they moved to another plan) projects nothing.
  projectedInstallmentIn(month: YearMonth): ProjectedInstallment | null {
    const number = month.compareTo(this.props.firstMonth) + FIRST_INSTALLMENT;
    if (this.transactionIdsByNumber.size === 0 || !this.isInstallmentNumber(number)) {
      return null;
    }
    if (this.transactionIdsByNumber.has(number)) {
      return null;
    }
    return {
      planId: this.props.id,
      displayName: this.props.displayName,
      number,
      total: this.props.totalInstallments,
      amount: this.props.amount,
    };
  }

  toProps(): InstallmentPlanProps {
    return { ...this.props, transactionIdsByNumber: new Map(this.transactionIdsByNumber) };
  }

  private isSamePurchase(installment: BilledInstallment): boolean {
    const purchasedOn = installment.purchasedOn ?? null;
    if (purchasedOn === null && this.props.purchasedOn === null) {
      return this.isSameUndatedPurchase(installment);
    }
    return (
      purchasedOn !== null &&
      this.props.purchasedOn?.equals(purchasedOn) === true &&
      isSameMerchantCutShort(installment.merchantKey, this.props.merchantKey) &&
      this.isSameAmountButLeftoverCents(installment.amount)
    );
  }

  private isSameUndatedPurchase(installment: BilledInstallment): boolean {
    return (
      installment.merchantKey === this.props.merchantKey &&
      installment.amount.equals(this.props.amount) &&
      firstMonthOf(installment).equals(this.props.firstMonth)
    );
  }

  // Splitting a price leaves fewer cents over than there are installments.
  private isSameAmountButLeftoverCents(amount: Money): boolean {
    return Math.abs(amount.subtract(this.props.amount).cents) < this.props.totalInstallments;
  }

  private isInstallmentNumber(number: number): boolean {
    return number >= FIRST_INSTALLMENT && number <= this.props.totalInstallments;
  }

  private monthOf(number: number): YearMonth {
    return this.props.firstMonth.plusMonths(number - FIRST_INSTALLMENT);
  }
}

// Mercado Pago cuts the merchant name at a different length in each installment.
function isSameMerchantCutShort(first: string, second: string): boolean {
  return first.startsWith(second) || second.startsWith(first);
}

function firstMonthOf(installment: BilledInstallment): YearMonth {
  return installment.billMonth.plusMonths(FIRST_INSTALLMENT - installment.number);
}
