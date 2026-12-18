import { InvalidMoneyError, Money } from './money';

describe('Money', () => {
  it('is created from integer cents', () => {
    expect(Money.fromCents(2250).cents).toBe(2250);
  });

  it('rejects non integer cents', () => {
    expect(() => Money.fromCents(22.5)).toThrow(InvalidMoneyError);
  });

  it('has a zero value', () => {
    expect(Money.zero().cents).toBe(0);
  });

  it('adds and subtracts without floating point errors', () => {
    const tenCents = Money.fromCents(10);
    const twentyCents = Money.fromCents(20);

    expect(tenCents.add(twentyCents).cents).toBe(30);
    expect(tenCents.subtract(twentyCents).cents).toBe(-10);
  });

  it('sums a list of amounts', () => {
    const amounts = [Money.fromCents(100), Money.fromCents(250), Money.fromCents(50)];

    expect(Money.sum(amounts).cents).toBe(400);
    expect(Money.sum([]).cents).toBe(0);
  });

  it('compares amounts', () => {
    const small = Money.fromCents(100);
    const large = Money.fromCents(200);

    expect(small.isLessThan(large)).toBe(true);
    expect(large.isGreaterThan(small)).toBe(true);
    expect(small.equals(Money.fromCents(100))).toBe(true);
  });

  it('tells the percentage it represents of another amount', () => {
    const spent = Money.fromCents(8000);
    const limit = Money.fromCents(10000);

    expect(spent.percentageOf(limit)).toBe(80);
  });

  it('rejects a percentage of zero', () => {
    expect(() => Money.fromCents(100).percentageOf(Money.zero())).toThrow(RangeError);
  });

  it('delegates formatting to the shared BRL formatter', () => {
    expect(Money.fromCents(2250).format()).toBe('R$ 22,50');
  });
});
