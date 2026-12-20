import { DomainError } from '../../../shared/domain/domain-error';

export class InvalidBillingCycleError extends DomainError {
  constructor(closeDate: string, dueDate: string) {
    super(`A bill closing on ${closeDate} cannot be due on ${dueDate}`);
  }
}
