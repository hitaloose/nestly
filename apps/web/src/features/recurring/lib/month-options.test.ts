import { YearMonth } from '@nestly/shared';
import { aRecurringExpense } from '../testing/recurring-builders';
import { adjustmentMonthOptions, endMonthOptions, startMonthOptions } from './month-options';

const DECEMBER = YearMonth.parse('2026-12');
const asText = (months: readonly YearMonth[]) => months.map((month) => month.toString());

describe('startMonthOptions', () => {
  it('goes from a year before to a year after the current month', () => {
    const options = asText(startMonthOptions(DECEMBER));

    expect(options[0]).toBe('2025-12');
    expect(options.at(-1)).toBe('2027-12');
    expect(options).toHaveLength(25);
  });
});

describe('endMonthOptions', () => {
  it('starts at the start month', () => {
    const options = asText(endMonthOptions(YearMonth.parse('2027-01')));

    expect(options[0]).toBe('2027-01');
    expect(options).toHaveLength(36);
  });
});

describe('adjustmentMonthOptions', () => {
  it('starts after the current month', () => {
    expect(asText(adjustmentMonthOptions(aRecurringExpense(), DECEMBER))[0]).toBe('2027-01');
  });

  it('starts after the latest value version', () => {
    const rent = aRecurringExpense({
      valueVersions: [
        { effectiveFrom: '2026-03', effectiveUntil: '2027-02', amountCents: 1 },
        { effectiveFrom: '2027-03', effectiveUntil: null, amountCents: 2 },
      ],
    });

    expect(asText(adjustmentMonthOptions(rent, DECEMBER))[0]).toBe('2027-04');
  });

  it('stops at the end month', () => {
    const rent = aRecurringExpense({ endMonth: '2027-02' });

    expect(asText(adjustmentMonthOptions(rent, DECEMBER))).toEqual(['2027-01', '2027-02']);
    expect(adjustmentMonthOptions(aRecurringExpense({ endMonth: '2026-12' }), DECEMBER)).toEqual(
      [],
    );
  });
});
