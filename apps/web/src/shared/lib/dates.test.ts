import { YearMonth } from '@nestly/shared';
import {
  dayOfMonth,
  currentMonthOf,
  formatCalendarDate,
  formatDayAndMonth,
  formatDayHeading,
  formatLongMonthLabel,
  formatMonthLabel,
  formatMonthName,
  formatPastMoment,
  formatRelativeMoment,
  formatWeekdayHeading,
} from './dates';

// 17 dez 2026, 22:00 in São Paulo — already 18 dez in UTC.
const NOW = new Date('2026-12-18T01:00:00.000Z');

describe('formatDayHeading', () => {
  it('calls the São Paulo date today "Hoje"', () => {
    expect(formatDayHeading('2026-12-17', NOW)).toBe('Hoje, 17 dez');
  });

  it('calls the day before "Ontem"', () => {
    expect(formatDayHeading('2026-12-16', NOW)).toBe('Ontem, 16 dez');
  });

  it('shows only day and month for older days of the same year', () => {
    expect(formatDayHeading('2026-12-01', NOW)).toBe('1 dez');
  });

  it('adds the year for days of another year', () => {
    expect(formatDayHeading('2025-12-30', NOW)).toBe('30 dez 2025');
  });
});

describe('formatMonthLabel', () => {
  it('shows the short month capitalized with the year', () => {
    expect(formatMonthLabel(YearMonth.parse('2026-12'))).toBe('Dez 2026');
    expect(formatMonthLabel(YearMonth.parse('2027-03'))).toBe('Mar 2027');
  });
});

describe('formatLongMonthLabel', () => {
  it('shows the whole month capitalized with the year', () => {
    expect(formatLongMonthLabel(YearMonth.parse('2027-01'))).toBe('Janeiro 2027');
    expect(formatLongMonthLabel(YearMonth.parse('2027-03'))).toBe('Março 2027');
  });
});

describe('formatRelativeMoment', () => {
  it('says "hoje" for a moment of the same São Paulo day', () => {
    expect(formatRelativeMoment('2026-12-17T10:02:00.000Z', NOW)).toBe('hoje às 07:02');
  });

  it('says "amanhã" for the next day', () => {
    expect(formatRelativeMoment('2026-12-18T10:00:00.000Z', NOW)).toBe('amanhã às 07:00');
  });

  it('says "ontem" for the day before', () => {
    expect(formatRelativeMoment('2026-12-16T22:30:00.000Z', NOW)).toBe('ontem às 19:30');
  });

  it('shows the date for other days', () => {
    expect(formatRelativeMoment('2026-12-10T10:00:00.000Z', NOW)).toBe('10/12 às 07:00');
  });
});

describe('formatCalendarDate', () => {
  it('shows the São Paulo date as DD/MM/AAAA', () => {
    expect(formatCalendarDate('2027-03-12T00:00:00.000Z')).toBe('11/03/2027');
  });
});

describe('currentMonthOf', () => {
  it('uses the São Paulo month', () => {
    expect(currentMonthOf(new Date('2027-01-01T02:00:00.000Z')).toString()).toBe('2026-12');
  });
});

describe('formatMonthName', () => {
  it('names the month in full, in lower case', () => {
    expect(formatMonthName(YearMonth.parse('2026-12'))).toBe('dezembro');
  });
});

describe('formatDayAndMonth', () => {
  it('writes a calendar date as day/month', () => {
    expect(formatDayAndMonth('2026-12-05')).toBe('05/12');
  });
});

describe('formatWeekdayHeading', () => {
  it('names the weekday without "-feira", then the day and the month', () => {
    expect(formatWeekdayHeading('2026-12-17')).toBe('Quinta, 17 de dezembro');
    expect(formatWeekdayHeading('2026-12-01')).toBe('Terça, 1 de dezembro');
  });

  it('keeps the weekend names whole', () => {
    expect(formatWeekdayHeading('2026-12-19')).toBe('Sábado, 19 de dezembro');
    expect(formatWeekdayHeading('2026-12-20')).toBe('Domingo, 20 de dezembro');
  });
});

describe('formatPastMoment', () => {
  it('shows only the time for a moment of the same São Paulo day', () => {
    expect(formatPastMoment('2026-12-17T09:02:00.000Z', NOW)).toBe('às 06:02');
  });

  it('says "ontem" for the day before', () => {
    expect(formatPastMoment('2026-12-16T09:02:00.000Z', NOW)).toBe('ontem às 06:02');
  });

  it('shows the date for older days', () => {
    expect(formatPastMoment('2026-12-15T09:02:00.000Z', NOW)).toBe('em 15/12 às 06:02');
  });
});

describe('dayOfMonth', () => {
  it('reads the day of a calendar date', () => {
    expect(dayOfMonth('2026-11-05')).toBe(5);
  });
});
