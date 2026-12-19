import { ConflictError } from '../../../shared/domain/domain-error';

export class ClassificationAlreadyRunningError extends ConflictError {
  constructor() {
    super('A classification is already running');
  }
}
