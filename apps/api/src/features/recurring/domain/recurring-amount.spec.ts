import { Money } from '../../../shared/domain/money';
import { ensurePositiveAmount, ensureNonNegativeAmount } from './recurring-amount';
import { InvalidRecurringAmountError } from './recurring-errors';

describe('recurring amounts', () => {
  it('accepts a positive value', () => {
    expect(ensurePositiveAmount(Money.fromCents(180000)).cents).toBe(180000);
  });

  it('rejects a zero or negative value', () => {
    expect(() => ensurePositiveAmount(Money.zero())).toThrow(InvalidRecurringAmountError);
    expect(() => ensurePositiveAmount(Money.fromCents(-1))).toThrow(InvalidRecurringAmountError);
  });

  it('accepts a zero actual amount but not a negative one', () => {
    expect(ensureNonNegativeAmount(Money.zero()).cents).toBe(0);
    expect(() => ensureNonNegativeAmount(Money.fromCents(-1))).toThrow(InvalidRecurringAmountError);
  });
});
