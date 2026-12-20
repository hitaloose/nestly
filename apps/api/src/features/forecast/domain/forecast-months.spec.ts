import { YearMonth } from '@nestly/shared';
import { forecastMonthsAfter } from './forecast-months';

describe('forecastMonthsAfter', () => {
  it('lists the months that follow the current one, crossing the year', () => {
    const months = forecastMonthsAfter(YearMonth.parse('2026-11'), 3);

    expect(months.map(String)).toEqual(['2026-12', '2027-01', '2027-02']);
  });

  it('lists no month when asked for none', () => {
    expect(forecastMonthsAfter(YearMonth.parse('2026-12'), 0)).toEqual([]);
  });
});
