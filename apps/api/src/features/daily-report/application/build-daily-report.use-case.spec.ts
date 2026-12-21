import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Money } from '../../../shared/domain/money';
import { CreatedPurchase, ReportForecastMonth } from '../domain/daily-report';
import { aForecastMonth, aReportLimit } from '../testing/daily-report-builders';
import {
  BuildDailyReportUseCase,
  REPORT_FORECAST_MONTH_COUNT,
} from './build-daily-report.use-case';
import { CurrentMonth } from './ports/month-limits.reader';
import { LastSyncPurchases } from './ports/synced-purchases.reader';

const SYNCED_AT = new Date('2026-12-21T10:02:00.000Z');

const IFOOD: CreatedPurchase = {
  accountId: 'nubank-card',
  institution: 'Nubank',
  name: 'iFood',
  amount: Money.fromCents(5490),
  occurredOn: CalendarDate.parse('2026-12-20'),
  installment: null,
  categoryName: 'Restaurantes',
  needsReview: true,
  ignored: false,
};

const CURRENT_MONTH: CurrentMonth = {
  today: CalendarDate.parse('2026-12-21'),
  month: {
    month: YearMonth.parse('2026-12'),
    spent: Money.fromCents(432000),
    limits: [aReportLimit()],
  },
};

describe('BuildDailyReportUseCase', () => {
  let lastSync: LastSyncPurchases;
  let requestedMonthCount: number | null;
  let buildDailyReport: BuildDailyReportUseCase;

  beforeEach(() => {
    lastSync = { syncedAt: SYNCED_AT, purchases: [IFOOD] };
    requestedMonthCount = null;
    buildDailyReport = new BuildDailyReportUseCase(
      { lastSync: async () => lastSync },
      { currentMonth: async () => CURRENT_MONTH },
      {
        nextMonths: async (count: number): Promise<ReportForecastMonth[]> => {
          requestedMonthCount = count;
          return [aForecastMonth()];
        },
      },
    );
  });

  it('puts together the new purchases, the current month and the next months', async () => {
    const report = await buildDailyReport.execute();

    expect(report).toEqual({
      today: CURRENT_MONTH.today,
      newPurchases: {
        syncedAt: SYNCED_AT,
        count: 1,
        shown: [expect.objectContaining({ name: 'iFood', needsReview: true })],
        needsReviewCount: 1,
      },
      month: CURRENT_MONTH.month,
      nextMonths: [aForecastMonth()],
    });
  });

  it(`asks for the next ${REPORT_FORECAST_MONTH_COUNT} months`, async () => {
    await buildDailyReport.execute();

    expect(requestedMonthCount).toBe(REPORT_FORECAST_MONTH_COUNT);
  });

  it('reports no new purchases before the first sync', async () => {
    lastSync = { syncedAt: null, purchases: [] };

    const { newPurchases } = await buildDailyReport.execute();

    expect(newPurchases).toEqual({ syncedAt: null, count: 0, shown: [], needsReviewCount: 0 });
  });
});
