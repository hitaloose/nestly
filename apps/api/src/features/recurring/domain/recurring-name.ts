import { RECURRING_NAME_MAX_LENGTH } from '@nestly/shared';
import { InvalidRecurringNameError } from './recurring-errors';

export class RecurringName {
  private constructor(readonly value: string) {}

  static create(raw: string): RecurringName {
    const value = raw.trim();
    if (value.length === 0 || value.length > RECURRING_NAME_MAX_LENGTH) {
      throw new InvalidRecurringNameError();
    }
    return new RecurringName(value);
  }
}
