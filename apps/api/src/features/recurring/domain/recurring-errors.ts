import { FIRST_DUE_DAY, LAST_DUE_DAY, RECURRING_NAME_MAX_LENGTH } from '@nestly/shared';
import { ConflictError, DomainError, NotFoundError } from '../../../shared/domain/domain-error';

export class InvalidRecurringNameError extends DomainError {
  constructor() {
    super(`Recurring expense name must have between 1 and ${RECURRING_NAME_MAX_LENGTH} characters`);
  }
}

export class InvalidDueDayError extends DomainError {
  constructor(day: number) {
    super(
      `Due day must be an integer between ${FIRST_DUE_DAY} and ${LAST_DUE_DAY}, received ${day}`,
    );
  }
}

export class InvalidRecurringAmountError extends DomainError {
  constructor(cents: number) {
    super(`Recurring amount ${cents} is not allowed here`);
  }
}

export class InvalidRecurringPeriodError extends DomainError {
  constructor(startMonth: string, endMonth: string) {
    super(`End month ${endMonth} is before the start month ${startMonth}`);
  }
}

export class InvalidAdjustmentMonthError extends DomainError {
  constructor(effectiveFrom: string) {
    super(
      `An adjustment from ${effectiveFrom} must start after the current month, ` +
        'after the latest value and before the end month',
    );
  }
}

export class ValueAdjustmentNotAllowedError extends DomainError {
  constructor() {
    super('Only fixed recurring expenses can have their value adjusted');
  }
}

export class RecurringExpenseNotStartedError extends DomainError {
  constructor(startMonth: string) {
    super(`The recurring expense only starts in ${startMonth} and cannot be ended yet`);
  }
}

export class FixedEntryAmountNotAllowedError extends DomainError {
  constructor() {
    super('A fixed monthly entry is paid with its expected amount; no amount can be given');
  }
}

export class MissingActualAmountError extends DomainError {
  constructor() {
    super('An estimated monthly entry needs the actual amount to be settled');
  }
}

export class PaymentPurchaseNotEligibleError extends DomainError {
  constructor(transactionId: string) {
    super(`Purchase ${transactionId} cannot pay a bill: it must be money spent`);
  }
}

export class InvalidPaymentFilterError extends DomainError {
  constructor() {
    super('The period and the amounts to look for must not end before they start');
  }
}

export class ChargePurchaseNotOnCardError extends DomainError {
  constructor(transactionId: string) {
    super(`Purchase ${transactionId} was not made on the card of the recurring expense`);
  }
}

export class RecurringCardNotFoundError extends NotFoundError {
  constructor(accountId: string) {
    super(`Credit card ${accountId} was not found`);
  }
}

export class RecurringExpenseNotFoundError extends NotFoundError {
  constructor(id: string) {
    super(`Recurring expense ${id} was not found`);
  }
}

export class MonthlyEntryNotFoundError extends NotFoundError {
  constructor(id: string) {
    super(`Monthly entry ${id} was not found`);
  }
}

export class PaymentPurchaseNotFoundError extends NotFoundError {
  constructor(transactionId: string) {
    super(`Purchase ${transactionId} was not found`);
  }
}

export class PurchaseAlreadyPaysAnotherBillError extends ConflictError {
  constructor(transactionId: string) {
    super(`Purchase ${transactionId} already pays another bill`);
  }
}

export class RecurringExpenseHasSettledEntriesError extends ConflictError {
  constructor(id: string) {
    super(`Recurring expense ${id} already had a bill paid and can only be ended`);
  }
}
