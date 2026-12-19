import { YearMonth } from '@nestly/shared';
import { aRecurringExpense, anEstimatedExpense } from '../testing/recurring-builders';
import {
  isVersionInForce,
  percentChangeLabel,
  recurringSubtitle,
  valueVersionPeriod,
} from './recurring-labels';

const DECEMBER = YearMonth.parse('2026-12');

describe('recurringSubtitle', () => {
  it('describes a fixed expense with its category, due day and start', () => {
    expect(recurringSubtitle(aRecurringExpense())).toBe('Moradia · dia 05 · desde Mar 2026');
  });

  it('adds the end month when there is one', () => {
    expect(recurringSubtitle(aRecurringExpense({ endMonth: '2026-12' }))).toBe(
      'Moradia · dia 05 · desde Mar 2026 · até Dez 2026',
    );
  });

  it('describes an estimated expense by its average', () => {
    expect(recurringSubtitle(anEstimatedExpense())).toBe(
      'Moradia · dia 20 · média dos últimos 6 meses',
    );
  });
});

describe('valueVersionPeriod', () => {
  it('shows a closed period', () => {
    const version = { effectiveFrom: '2025-01', effectiveUntil: '2026-02', amountCents: 1 };

    expect(valueVersionPeriod(version, DECEMBER)).toBe('Jan 2025 – Fev 2026');
  });

  it('calls the open period that already started "atual"', () => {
    const version = { effectiveFrom: '2026-03', effectiveUntil: null, amountCents: 1 };

    expect(valueVersionPeriod(version, DECEMBER)).toBe('Mar 2026 – atual');
  });

  it('shows a future period from its first month', () => {
    const version = { effectiveFrom: '2027-03', effectiveUntil: null, amountCents: 1 };

    expect(valueVersionPeriod(version, DECEMBER)).toBe('A partir de Mar 2027');
  });
});

describe('isVersionInForce', () => {
  it('tells whether the current month falls in the version', () => {
    expect(
      isVersionInForce(
        { effectiveFrom: '2026-03', effectiveUntil: '2027-02', amountCents: 1 },
        DECEMBER,
      ),
    ).toBe(true);
    expect(
      isVersionInForce(
        { effectiveFrom: '2027-03', effectiveUntil: null, amountCents: 1 },
        DECEMBER,
      ),
    ).toBe(false);
  });
});

describe('percentChangeLabel', () => {
  it('shows the signed change with one decimal', () => {
    expect(percentChangeLabel(180000, 195000)).toBe('+8,3%');
    expect(percentChangeLabel(200000, 150000)).toBe('-25,0%');
  });
});
