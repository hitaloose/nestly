import { formatMoneyInput, parseMoneyInput } from './money-input';

describe('parseMoneyInput', () => {
  it.each([
    ['R$ 1.950,00', 195000],
    ['1950', 195000],
    ['1.950', 195000],
    ['1950,5', 195050],
    ['19,90', 1990],
    [' 0,99 ', 99],
    ['R$\u00a0102,30', 10230],
    ['0', 0],
  ])('reads "%s" as %i cents', (text, cents) => {
    expect(parseMoneyInput(text)).toBe(cents);
  });

  it.each(['', 'abc', '1,999', '-10', '1.95', '12,3,4'])('rejects "%s"', (text) => {
    expect(parseMoneyInput(text)).toBeNull();
  });
});

describe('formatMoneyInput', () => {
  it('writes cents the way the user types them', () => {
    expect(formatMoneyInput(195000)).toBe('1.950,00');
    expect(formatMoneyInput(99)).toBe('0,99');
  });
});
