import { RecurringKind } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { MonthlyEntry } from './monthly-entry';
import { FixedEntryAmountNotAllowedError, MissingActualAmountError } from './recurring-errors';

/** A fixed entry is paid with what was expected; an estimated one needs the bill's real amount. */
export function settleEntry(entry: MonthlyEntry, kind: RecurringKind, actual: Money | null): void {
  if (kind === 'fixed') {
    settleFixedEntry(entry, actual);
    return;
  }
  if (actual === null) {
    throw new MissingActualAmountError();
  }
  entry.settle(actual);
}

function settleFixedEntry(entry: MonthlyEntry, actual: Money | null): void {
  if (actual !== null) {
    throw new FixedEntryAmountNotAllowedError();
  }
  entry.settleAsExpected();
}
