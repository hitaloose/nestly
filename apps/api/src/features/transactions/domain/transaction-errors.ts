import { DomainError, NotFoundError } from '../../../shared/domain/domain-error';

export class InvalidInstallmentError extends DomainError {
  constructor(number: number, total: number) {
    super(
      `Installment must be a whole number between 1 and the total, received ${number} of ${total}`,
    );
  }
}

export class InvalidCalendarDateError extends DomainError {
  constructor(raw: string) {
    super(`Date must be a valid YYYY-MM-DD value, received "${raw}"`);
  }
}

export class UnknownPluggyAccountError extends DomainError {
  constructor(pluggyAccountId: string) {
    super(`Transaction refers to Pluggy account ${pluggyAccountId}, which was not imported`);
  }
}

export class TransactionNotFoundError extends NotFoundError {
  constructor(id: string) {
    super(`Transaction ${id} was not found`);
  }
}
