import { YearMonth } from '@nestly/shared';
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
  /** The real installments, by installment number. */
  transactionIdsByNumber: ReadonlyMap<number, string>;
}

/**
 * The installments of one purchase. Pluggy has no id that groups them, so they are recognized
 * by card, merchant, number and amount of installments and the month of the first one.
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
      installment.merchantKey === this.props.merchantKey &&
      installment.total === this.props.totalInstallments &&
      installment.amount.equals(this.props.amount) &&
      firstMonthOf(installment).equals(this.props.firstMonth)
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

  private isInstallmentNumber(number: number): boolean {
    return number >= FIRST_INSTALLMENT && number <= this.props.totalInstallments;
  }

  private monthOf(number: number): YearMonth {
    return this.props.firstMonth.plusMonths(number - FIRST_INSTALLMENT);
  }
}

function firstMonthOf(installment: BilledInstallment): YearMonth {
  return installment.billMonth.plusMonths(FIRST_INSTALLMENT - installment.number);
}
