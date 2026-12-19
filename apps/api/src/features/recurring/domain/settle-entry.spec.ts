import { Money } from '../../../shared/domain/money';
import { aMonthlyEntry } from '../testing/recurring-builders';
import { FixedEntryAmountNotAllowedError, MissingActualAmountError } from './recurring-errors';
import { settleEntry } from './settle-entry';

describe('settleEntry', () => {
  it('pays a fixed entry with its expected amount', () => {
    const entry = aMonthlyEntry({ expectedCents: 180000 });

    settleEntry(entry, 'fixed', null);

    expect(entry.actual?.cents).toBe(180000);
  });

  it('refuses an amount for a fixed entry', () => {
    expect(() => settleEntry(aMonthlyEntry(), 'fixed', Money.fromCents(190000))).toThrow(
      FixedEntryAmountNotAllowedError,
    );
  });

  it('settles an estimated entry with the actual amount', () => {
    const entry = aMonthlyEntry({ expectedCents: 23000 });

    settleEntry(entry, 'estimated', Money.fromCents(25130));

    expect(entry.actual?.cents).toBe(25130);
  });

  it('requires the actual amount for an estimated entry', () => {
    expect(() => settleEntry(aMonthlyEntry(), 'estimated', null)).toThrow(MissingActualAmountError);
  });
});
