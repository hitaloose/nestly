import { DomainError } from '../../../shared/domain/domain-error';

export class InvalidLimitAmountError extends DomainError {
  constructor(cents: number) {
    super(`A category limit must be zero or more, received ${cents}`);
  }
}
