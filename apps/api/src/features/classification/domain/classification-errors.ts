import { ConflictError, DomainError } from '../../../shared/domain/domain-error';

export class ClassificationAlreadyRunningError extends ConflictError {
  constructor() {
    super('A classification is already running');
  }
}

export class InactiveCategoryError extends DomainError {
  constructor(categoryId: string) {
    super(`Category ${categoryId} does not exist or is archived`);
  }
}
