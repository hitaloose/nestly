import { describe, expect, it } from 'vitest';
import { formatWholeNumber, formatWholeReais } from './money';

describe('formatWholeReais', () => {
  it('shows whole reais, rounding the cents half up', () => {
    expect(formatWholeReais(268650)).toBe('R$\u00a02.687');
    expect(formatWholeReais(268649)).toBe('R$\u00a02.686');
  });
});

describe('formatWholeNumber', () => {
  it('shows whole reais without the currency', () => {
    expect(formatWholeNumber(195000)).toBe('1.950');
    expect(formatWholeNumber(41190)).toBe('412');
  });
});
