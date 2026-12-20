import { YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { CategoryLimit, limitInForce, limitsInForceByCategory } from './category-limit';
import { InvalidLimitAmountError } from './budget-errors';

const MARKET = 'market';
const LEISURE = 'leisure';

function aLimit(categoryId: string, effectiveFrom: string, cents: number | null): CategoryLimit {
  return CategoryLimit.create({
    categoryId,
    effectiveFrom: YearMonth.parse(effectiveFrom),
    amount: cents === null ? null : Money.fromCents(cents),
  });
}

const december = YearMonth.parse('2026-12');

describe('CategoryLimit', () => {
  it('refuses a negative amount', () => {
    expect(() => aLimit(MARKET, '2026-12', -1)).toThrow(InvalidLimitAmountError);
  });

  it('accepts a zero amount and no amount at all', () => {
    expect(aLimit(MARKET, '2026-12', 0).amount?.cents).toBe(0);
    expect(aLimit(MARKET, '2026-12', null).amount).toBeNull();
  });
});

describe('limitInForce', () => {
  it('uses the latest version that started by the month', () => {
    const versions = [
      aLimit(MARKET, '2026-09', 100000),
      aLimit(MARKET, '2026-11', 120000),
      aLimit(MARKET, '2027-01', 150000),
    ];

    expect(limitInForce(versions, december)?.cents).toBe(120000);
    expect(limitInForce(versions, YearMonth.parse('2026-10'))?.cents).toBe(100000);
  });

  it('has no limit before the first version', () => {
    expect(
      limitInForce([aLimit(MARKET, '2026-11', 120000)], YearMonth.parse('2026-10')),
    ).toBeNull();
  });

  it('has no limit from a version that removed it', () => {
    const versions = [aLimit(MARKET, '2026-09', 100000), aLimit(MARKET, '2026-12', null)];

    expect(limitInForce(versions, december)).toBeNull();
    expect(limitInForce(versions, YearMonth.parse('2026-11'))?.cents).toBe(100000);
  });
});

describe('limitsInForceByCategory', () => {
  it('keeps the limit in force of each category that has one', () => {
    const limits = limitsInForceByCategory(
      [
        aLimit(MARKET, '2026-09', 100000),
        aLimit(MARKET, '2026-11', 120000),
        aLimit(LEISURE, '2026-09', 40000),
        aLimit(LEISURE, '2026-12', null),
      ],
      december,
    );

    expect([...limits.keys()]).toEqual([MARKET]);
    expect(limits.get(MARKET)?.cents).toBe(120000);
  });
});
