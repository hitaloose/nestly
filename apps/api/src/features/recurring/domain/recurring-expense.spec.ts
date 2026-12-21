import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { DueDay } from './due-day';
import { RecurringExpense } from './recurring-expense';
import {
  InvalidAdjustmentMonthError,
  InvalidRecurringAmountError,
  InvalidRecurringPeriodError,
  RecurringExpenseNotStartedError,
  ValueAdjustmentNotAllowedError,
} from './recurring-errors';
import { RecurringName } from './recurring-name';

const HOME_ID = '0b7e3a52-1f43-4d5e-9a0c-6f1b2c3d4e51';
const month = (value: string) => YearMonth.parse(value);
const cents = (value: number) => Money.fromCents(value);

function buildRent(overrides: { endMonth?: string } = {}): RecurringExpense {
  return RecurringExpense.create({
    id: 'rent',
    name: RecurringName.create('Aluguel'),
    kind: 'fixed',
    categoryId: HOME_ID,
    dueDay: DueDay.create(5),
    startMonth: month('2026-03'),
    endMonth: overrides.endMonth ? month(overrides.endMonth) : null,
    amount: cents(180000),
  });
}

function buildEnergy(): RecurringExpense {
  return RecurringExpense.create({
    id: 'energy',
    name: RecurringName.create('Energia'),
    kind: 'estimated',
    categoryId: HOME_ID,
    dueDay: DueDay.create(20),
    startMonth: month('2026-01'),
    endMonth: null,
    amount: cents(23000),
  });
}

describe('RecurringExpense', () => {
  describe('create', () => {
    it('starts with one value version effective from the start month', () => {
      const rent = buildRent();

      expect(rent.valueVersions).toHaveLength(1);
      expect(rent.valueVersions[0].effectiveFrom.toString()).toBe('2026-03');
      expect(rent.valueVersions[0].amount.cents).toBe(180000);
    });

    it('rejects an end month before the start month', () => {
      expect(() => buildRent({ endMonth: '2026-02' })).toThrow(InvalidRecurringPeriodError);
    });

    it('accepts an end month equal to the start month', () => {
      expect(buildRent({ endMonth: '2026-03' }).endMonth?.toString()).toBe('2026-03');
    });

    it('rejects a value that is not positive', () => {
      expect(() =>
        RecurringExpense.create({
          id: 'rent',
          name: RecurringName.create('Aluguel'),
          kind: 'fixed',
          categoryId: HOME_ID,
          dueDay: DueDay.create(5),
          startMonth: month('2026-03'),
          endMonth: null,
          amount: Money.zero(),
        }),
      ).toThrow(InvalidRecurringAmountError);
    });
  });

  describe('isActiveIn', () => {
    it('is active from the start month on when it has no end', () => {
      const rent = buildRent();

      expect(rent.isActiveIn(month('2026-02'))).toBe(false);
      expect(rent.isActiveIn(month('2026-03'))).toBe(true);
      expect(rent.isActiveIn(month('2030-01'))).toBe(true);
    });

    it('is not active after the end month', () => {
      const rent = buildRent({ endMonth: '2026-12' });

      expect(rent.isActiveIn(month('2026-12'))).toBe(true);
      expect(rent.isActiveIn(month('2027-01'))).toBe(false);
    });
  });

  describe('adjustValue', () => {
    it('adds a version that applies from its month on, keeping earlier months unchanged', () => {
      const rent = buildRent();

      rent.adjustValue(cents(195000), month('2027-03'), month('2026-12'));

      expect(rent.valueVersionFor(month('2027-02')).amount.cents).toBe(180000);
      expect(rent.valueVersionFor(month('2027-03')).amount.cents).toBe(195000);
      expect(rent.valueVersionFor(month('2028-01')).amount.cents).toBe(195000);
    });

    it('accepts the month right after the current one', () => {
      const rent = buildRent();

      rent.adjustValue(cents(195000), month('2027-01'), month('2026-12'));

      expect(rent.valueVersions).toHaveLength(2);
    });

    it('rejects the current month or earlier', () => {
      const rent = buildRent();

      expect(() => rent.adjustValue(cents(195000), month('2026-12'), month('2026-12'))).toThrow(
        InvalidAdjustmentMonthError,
      );
    });

    it('rejects a month that is not after the latest version', () => {
      const rent = buildRent();
      rent.adjustValue(cents(195000), month('2027-03'), month('2026-12'));

      expect(() => rent.adjustValue(cents(200000), month('2027-02'), month('2026-12'))).toThrow(
        InvalidAdjustmentMonthError,
      );
      expect(() => rent.adjustValue(cents(200000), month('2027-03'), month('2026-12'))).toThrow(
        InvalidAdjustmentMonthError,
      );
    });

    it('rejects a month after the end month', () => {
      const rent = buildRent({ endMonth: '2027-01' });

      expect(() => rent.adjustValue(cents(195000), month('2027-02'), month('2026-12'))).toThrow(
        InvalidAdjustmentMonthError,
      );
    });

    it('rejects a value that is not positive', () => {
      const rent = buildRent();

      expect(() => rent.adjustValue(Money.zero(), month('2027-01'), month('2026-12'))).toThrow(
        InvalidRecurringAmountError,
      );
    });

    it('is not allowed for an estimated expense', () => {
      const energy = buildEnergy();

      expect(() => energy.adjustValue(cents(25000), month('2027-01'), month('2026-12'))).toThrow(
        ValueAdjustmentNotAllowedError,
      );
    });
  });

  describe('valueVersionFor', () => {
    it('uses the first version for a month before the start', () => {
      expect(buildRent().valueVersionFor(month('2025-01')).amount.cents).toBe(180000);
    });
  });

  describe('end', () => {
    it('makes the current month the last one', () => {
      const rent = buildRent();

      rent.end(month('2026-12'));

      expect(rent.endMonth?.toString()).toBe('2026-12');
    });

    it('brings a future end month back to the current month', () => {
      const rent = buildRent({ endMonth: '2027-06' });

      rent.end(month('2026-12'));

      expect(rent.endMonth?.toString()).toBe('2026-12');
    });

    it('keeps an end month that already passed', () => {
      const rent = buildRent({ endMonth: '2026-10' });

      rent.end(month('2026-12'));

      expect(rent.endMonth?.toString()).toBe('2026-10');
    });

    it('rejects ending an expense that has not started yet', () => {
      const rent = buildRent();

      expect(() => rent.end(month('2026-02'))).toThrow(RecurringExpenseNotStartedError);
    });
  });

  describe('registration changes', () => {
    it('renames, changes the category and the due day', () => {
      const rent = buildRent();

      rent.rename(RecurringName.create('Aluguel apto'));
      rent.changeCategory('other-category');
      rent.changeDueDay(DueDay.create(10));

      expect(rent.name.value).toBe('Aluguel apto');
      expect(rent.categoryId).toBe('other-category');
      expect(rent.dueDay.value).toBe(10);
    });
  });

  describe('card charge', () => {
    it('is not charged to a card unless told so', () => {
      expect(buildRent().cardCharge).toBeNull();
    });

    it('remembers the card and learns the merchant that charges it', () => {
      const rent = buildRent();

      rent.chargeToCard('nubank');
      rent.learnChargeMerchant('Netflix.com');

      expect(rent.cardCharge).toEqual({ accountId: 'nubank', merchantName: 'Netflix.com' });
    });

    it('keeps the merchant when moved to another card', () => {
      const rent = buildRent();
      rent.chargeToCard('nubank');
      rent.learnChargeMerchant('Netflix.com');

      rent.chargeToCard('mercado-pago');

      expect(rent.cardCharge).toEqual({ accountId: 'mercado-pago', merchantName: 'Netflix.com' });
    });

    it('forgets the merchant along with the card', () => {
      const rent = buildRent();
      rent.chargeToCard('nubank');
      rent.learnChargeMerchant('Netflix.com');

      rent.stopChargingToCard();
      rent.chargeToCard('nubank');

      expect(rent.cardCharge).toEqual({ accountId: 'nubank', merchantName: null });
    });

    it('learns no merchant without a card', () => {
      const rent = buildRent();

      rent.learnChargeMerchant('Netflix.com');

      expect(rent.cardCharge).toBeNull();
    });
  });
});
