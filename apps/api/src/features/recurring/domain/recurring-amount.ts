import { Money } from '../../../shared/domain/money';
import { InvalidRecurringAmountError } from './recurring-errors';

export function ensurePositiveAmount(amount: Money): Money {
  if (!amount.isGreaterThan(Money.zero())) {
    throw new InvalidRecurringAmountError(amount.cents);
  }
  return amount;
}

export function ensureNonNegativeAmount(amount: Money): Money {
  if (amount.isLessThan(Money.zero())) {
    throw new InvalidRecurringAmountError(amount.cents);
  }
  return amount;
}
