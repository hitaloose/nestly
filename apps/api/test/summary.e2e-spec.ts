import { INestApplication } from '@nestjs/common';
import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import request from 'supertest';
import { CategoryResponse, TodaySummaryResponse } from '@nestly/shared';
import { IncomingTransaction } from '../src/features/transactions/application/import-transactions.command';
import { ImportTransactionsUseCase } from '../src/features/transactions/application/import-transactions.use-case';
import { CLOCK } from '../src/shared/domain/clock';
import { FakeClock } from '../src/shared/testing/fake-clock';
import { startPostgresContainer } from '../src/shared/testing/postgres-test-database';
import { createTestApp } from './create-test-app';

/** 2026-12-19 in São Paulo. */
const NOW = new Date('2026-12-19T12:00:00.000Z');

const IFOOD: IncomingTransaction = {
  pluggyTransactionId: 'pluggy-ifood',
  pluggyAccountId: 'pluggy-nubank-card',
  description: 'IFD*IFOOD',
  merchantName: 'iFood',
  amountCents: 6490,
  occurredOn: '2026-12-19',
  installment: null,
  pluggyStatus: 'pending',
};

describe('summary (e2e)', () => {
  let container: StartedPostgreSqlContainer;
  let app: INestApplication;

  beforeAll(async () => {
    container = await startPostgresContainer();
    app = await createTestApp(container.getConnectionUri(), (builder) =>
      builder.overrideProvider(CLOCK).useValue(new FakeClock(NOW)),
    );
    await app.get(ImportTransactionsUseCase).execute({
      accounts: [
        {
          pluggyAccountId: 'pluggy-nubank-card',
          institution: 'Nubank',
          kind: 'credit_card',
          name: 'Nubank Ultravioleta',
        },
      ],
      transactions: [
        IFOOD,
        {
          ...IFOOD,
          pluggyTransactionId: 'pluggy-cinema',
          merchantName: 'Cinemark',
          amountCents: 43200,
          occurredOn: '2026-12-18',
        },
        {
          ...IFOOD,
          pluggyTransactionId: 'pluggy-older',
          amountCents: 1000,
          occurredOn: '2026-12-02',
        },
      ],
    });
  });

  afterAll(async () => {
    await app?.close();
    await container?.stop();
  });

  const api = () => request(app.getHttpServer());

  async function categoryIdOf(name: string): Promise<string> {
    const categories: CategoryResponse[] = (await api().get('/api/categories')).body;
    return categories.find((category) => category.name === name)?.id ?? '';
  }

  it('summarizes today, yesterday, the month and the categories near their limit', async () => {
    const leisure = await categoryIdOf('Lazer');
    const transactions = (await api().get('/api/transactions').query({ month: '2026-12' })).body
      .transactions as { id: string; displayName: string }[];
    const cinema = transactions.find((transaction) => transaction.displayName === 'Cinemark');
    await api()
      .post(`/api/transactions/${cinema?.id}/category`)
      .send({ categoryId: leisure, rememberMerchant: false });
    await api().put(`/api/budget/limits/${leisure}`).send({ amountCents: 40000 });

    const response = await api().get('/api/summary/today');
    const summary: TodaySummaryResponse = response.body;

    expect(response.status).toBe(200);
    expect(summary.today).toMatchObject({ date: '2026-12-19', totalCents: 6490 });
    expect(summary.today.transactions.map((transaction) => transaction.displayName)).toEqual([
      'iFood',
    ]);
    expect(summary.yesterday).toMatchObject({ date: '2026-12-18', totalCents: 43200 });
    expect(summary.yesterday.transactions[0]).toMatchObject({
      displayName: 'Cinemark',
      institution: 'Nubank',
      category: { name: 'Lazer' },
    });
    expect(summary.month).toEqual({
      month: '2026-12',
      spentCents: 6490 + 43200 + 1000,
      plannedCents: 40000,
      freeCents: 40000 - (6490 + 43200 + 1000),
      daysLeft: 12,
    });
    expect(summary.limits).toEqual([
      {
        category: { id: leisure, name: 'Lazer', color: '#B8417A' },
        limitCents: 40000,
        spentCents: 43200,
        status: 'over_limit',
        availableCents: -3200,
        perWeekCents: 0,
        perDayCents: 0,
      },
    ]);
  });
});
