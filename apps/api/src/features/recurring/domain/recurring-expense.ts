import { RecurringKind, YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { CardCharge } from './card-charge';
import { DueDay } from './due-day';
import { ensurePositiveAmount } from './recurring-amount';
import {
  InvalidAdjustmentMonthError,
  InvalidRecurringPeriodError,
  RecurringExpenseNotStartedError,
  ValueAdjustmentNotAllowedError,
} from './recurring-errors';
import { RecurringName } from './recurring-name';
import { RecurringValueVersion } from './recurring-value-version';

/** Oldest first; an expense always has at least the version it was created with. */
export type ValueVersions = readonly [RecurringValueVersion, ...RecurringValueVersion[]];

interface RecurringExpenseRegistration {
  id: string;
  name: RecurringName;
  kind: RecurringKind;
  categoryId: string;
  dueDay: DueDay;
  startMonth: YearMonth;
  endMonth: YearMonth | null;
}

export interface NewRecurringExpenseProps extends RecurringExpenseRegistration {
  amount: Money;
}

export interface RecurringExpenseProps extends RecurringExpenseRegistration {
  cardCharge: CardCharge | null;
  valueVersions: ValueVersions;
}

export class RecurringExpense {
  readonly id: string;
  readonly kind: RecurringKind;
  readonly startMonth: YearMonth;
  private currentName: RecurringName;
  private currentCategoryId: string;
  private currentDueDay: DueDay;
  private currentEndMonth: YearMonth | null;
  private currentCardCharge: CardCharge | null;
  private versions: [RecurringValueVersion, ...RecurringValueVersion[]];

  private constructor(props: RecurringExpenseProps) {
    this.id = props.id;
    this.kind = props.kind;
    this.startMonth = props.startMonth;
    this.currentName = props.name;
    this.currentCategoryId = props.categoryId;
    this.currentDueDay = props.dueDay;
    this.currentEndMonth = props.endMonth;
    this.currentCardCharge = props.cardCharge;
    this.versions = [...props.valueVersions];
  }

  static create(props: NewRecurringExpenseProps): RecurringExpense {
    const { amount, ...registration } = props;
    ensureValidPeriod(registration.startMonth, registration.endMonth);
    const firstVersion = {
      amount: ensurePositiveAmount(amount),
      effectiveFrom: registration.startMonth,
    };
    return new RecurringExpense({
      ...registration,
      cardCharge: null,
      valueVersions: [firstVersion],
    });
  }

  static restore(props: RecurringExpenseProps): RecurringExpense {
    return new RecurringExpense(props);
  }

  get name(): RecurringName {
    return this.currentName;
  }

  get categoryId(): string {
    return this.currentCategoryId;
  }

  get dueDay(): DueDay {
    return this.currentDueDay;
  }

  get endMonth(): YearMonth | null {
    return this.currentEndMonth;
  }

  get cardCharge(): CardCharge | null {
    return this.currentCardCharge;
  }

  get valueVersions(): ValueVersions {
    return [...this.versions];
  }

  get latestVersion(): RecurringValueVersion {
    return this.versions[this.versions.length - 1] ?? this.versions[0];
  }

  get initialAmount(): Money {
    return this.versions[0].amount;
  }

  rename(name: RecurringName): void {
    this.currentName = name;
  }

  changeCategory(categoryId: string): void {
    this.currentCategoryId = categoryId;
  }

  changeDueDay(dueDay: DueDay): void {
    this.currentDueDay = dueDay;
  }

  // The same merchant goes on charging when the subscription moves to another card.
  chargeToCard(accountId: string): void {
    this.currentCardCharge = {
      accountId,
      merchantName: this.currentCardCharge?.merchantName ?? null,
    };
  }

  learnChargeMerchant(merchantName: string): void {
    if (this.currentCardCharge !== null) {
      this.currentCardCharge = { ...this.currentCardCharge, merchantName };
    }
  }

  stopChargingToCard(): void {
    this.currentCardCharge = null;
  }

  isActiveIn(month: YearMonth): boolean {
    if (month.isBefore(this.startMonth)) {
      return false;
    }
    return this.currentEndMonth === null || !month.isAfter(this.currentEndMonth);
  }

  valueVersionFor(month: YearMonth): RecurringValueVersion {
    const inForce = this.versions.filter((version) => !version.effectiveFrom.isAfter(month));
    return inForce.at(-1) ?? this.versions[0];
  }

  adjustValue(amount: Money, effectiveFrom: YearMonth, currentMonth: YearMonth): void {
    if (this.kind !== 'fixed') {
      throw new ValueAdjustmentNotAllowedError();
    }
    this.ensureAdjustableFrom(effectiveFrom, currentMonth);
    this.versions.push({ amount: ensurePositiveAmount(amount), effectiveFrom });
  }

  end(currentMonth: YearMonth): void {
    if (currentMonth.isBefore(this.startMonth)) {
      throw new RecurringExpenseNotStartedError(this.startMonth.toString());
    }
    if (this.currentEndMonth?.isBefore(currentMonth)) {
      return;
    }
    this.currentEndMonth = currentMonth;
  }

  private ensureAdjustableFrom(effectiveFrom: YearMonth, currentMonth: YearMonth): void {
    const isAfterCurrentMonth = effectiveFrom.isAfter(currentMonth);
    const isAfterLatestVersion = effectiveFrom.isAfter(this.latestVersion.effectiveFrom);
    const isWithinPeriod =
      this.currentEndMonth === null || !effectiveFrom.isAfter(this.currentEndMonth);
    if (!isAfterCurrentMonth || !isAfterLatestVersion || !isWithinPeriod) {
      throw new InvalidAdjustmentMonthError(effectiveFrom.toString());
    }
  }
}

function ensureValidPeriod(startMonth: YearMonth, endMonth: YearMonth | null): void {
  if (endMonth?.isBefore(startMonth)) {
    throw new InvalidRecurringPeriodError(startMonth.toString(), endMonth.toString());
  }
}
