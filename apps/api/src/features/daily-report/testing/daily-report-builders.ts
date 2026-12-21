import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Money } from '../../../shared/domain/money';
import { DailyReport, NewPurchase, ReportForecastMonth, ReportLimit } from '../domain/daily-report';

export function aNewPurchase(overrides: Partial<NewPurchase> = {}): NewPurchase {
  return {
    institution: 'Nubank',
    name: 'iFood',
    amount: Money.fromCents(5490),
    installment: null,
    categoryName: 'Restaurantes',
    needsReview: false,
    ignored: false,
    ...overrides,
  };
}

export function aReportLimit(overrides: Partial<ReportLimit> = {}): ReportLimit {
  return {
    categoryName: 'Mercado',
    limit: Money.fromCents(100000),
    spent: Money.fromCents(85000),
    status: 'near_limit',
    available: Money.fromCents(15000),
    perWeek: Money.fromCents(10500),
    perDay: Money.fromCents(1500),
    ...overrides,
  };
}

export function aForecastMonth(overrides: Partial<ReportForecastMonth> = {}): ReportForecastMonth {
  return {
    month: YearMonth.parse('2027-01'),
    total: Money.fromCents(612000),
    cards: Money.fromCents(320000),
    fixed: Money.fromCents(250000),
    estimated: Money.fromCents(42000),
    ...overrides,
  };
}

export function aDailyReport(overrides: Partial<DailyReport> = {}): DailyReport {
  return {
    today: CalendarDate.parse('2026-12-21'),
    newPurchases: {
      syncedAt: new Date('2026-12-21T10:02:00.000Z'),
      count: 1,
      shown: [aNewPurchase()],
      needsReviewCount: 0,
    },
    month: { month: YearMonth.parse('2026-12'), spent: Money.fromCents(432000), limits: [] },
    nextMonths: [aForecastMonth()],
    ...overrides,
  };
}
