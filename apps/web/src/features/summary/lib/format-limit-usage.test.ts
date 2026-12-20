import { formatLimitUsage } from './format-limit-usage';

describe('formatLimitUsage', () => {
  it('shows the spending and the limit in whole reais', () => {
    expect(formatLimitUsage(110400, 120000)).toBe('R$\u00a01.104 / 1.200');
  });

  it('rounds the cents to the nearest real', () => {
    expect(formatLimitUsage(43250, 40000)).toBe('R$\u00a0433 / 400');
    expect(formatLimitUsage(43249, 40000)).toBe('R$\u00a0432 / 400');
  });
});
