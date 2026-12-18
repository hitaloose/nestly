import { formatMoney } from './format-money';

const NON_BREAKING_SPACE = ' ';

describe('formatMoney', () => {
  it('formats integer cents as Brazilian reais', () => {
    expect(formatMoney(2250)).toBe(`R$${NON_BREAKING_SPACE}22,50`);
  });

  it('groups thousands with a dot', () => {
    expect(formatMoney(123456789)).toBe(`R$${NON_BREAKING_SPACE}1.234.567,89`);
  });

  it('formats negative amounts', () => {
    expect(formatMoney(-990)).toBe(`-R$${NON_BREAKING_SPACE}9,90`);
  });

  it('rejects non integer cents', () => {
    expect(() => formatMoney(22.5)).toThrow(RangeError);
  });
});
