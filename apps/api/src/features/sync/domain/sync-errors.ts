import { ConflictError, DomainError } from '../../../shared/domain/domain-error';

export class InvalidDailyScheduleTimeError extends DomainError {
  constructor(time: string) {
    super(`Daily schedule time must be a HH:mm value, received "${time}"`);
  }
}

export class SyncAlreadyRunningError extends ConflictError {
  constructor() {
    super('A sync is already running');
  }
}
