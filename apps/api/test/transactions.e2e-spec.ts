import { INestApplication } from '@nestjs/common';
import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import request from 'supertest';
import { ImportTransactionsUseCase } from '../src/features/transactions/application/import-transactions.use-case';
import { IncomingTransaction } from '../src/features/transactions/application/import-transactions.command';
import { startPostgresContainer } from '../src/shared/testing/postgres-test-database';
import { createTestApp } from './create-test-app';

const IFOOD: IncomingTransaction = {
  pluggyTransactionId: 'pluggy-ifood',
  pluggyAccountId: 'pluggy-nubank-card',
  description: 'IFD*IFOOD',
  merchantName: 'iFood',
  amountCents: 6490,
  occurredOn: '2026-12-17',
  installment: null,
  pluggyStatus: 'pending',
};

describe('/api/transactions (e2e)', () => {
  let container: StartedPostgreSqlContainer;
  let app: INestApplication;

  beforeAll(async () => {
    container = await startPostgresContainer();
    app = await createTestApp(container.getConnectionUri());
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
          pluggyTransactionId: 'pluggy-magalu',
          description: 'MAGAZINELUIZA',
          merchantName: null,
          amountCents: 3990,
          occurredOn: '2026-12-16',
          installment: { number: 3, total: 10 },
        },
        { ...IFOOD, pluggyTransactionId: 'pluggy-november', occurredOn: '2026-11-30' },
      ],
    });
  });

  afterAll(async () => {
    await app?.close();
    await container?.stop();
  });

  const api = () => request(app.getHttpServer());

  it('lists the purchases of the month, newest first, with the total', async () => {
    const response = await api().get('/api/transactions').query({ month: '2026-12' });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ month: '2026-12', totalCents: 10480, count: 2 });
    expect(response.body.transactions).toEqual([
      {
        id: expect.any(String),
        displayName: 'iFood',
        amountCents: 6490,
        occurredOn: '2026-12-17',
        institution: 'Nubank',
        accountKind: 'credit_card',
        installment: null,
        category: null,
        classificationStatus: 'unclassified',
        suggestedCategories: [],
      },
      expect.objectContaining({
        displayName: 'MAGAZINELUIZA',
        installment: { number: 3, total: 10 },
      }),
    ]);
  });

  it.each(['2026-13', 'dezembro', ''])('rejects the month "%s"', async (month) => {
    const response = await api().get('/api/transactions').query({ month });

    expect(response.status).toBe(400);
  });

  it('requires the month', async () => {
    const response = await api().get('/api/transactions');

    expect(response.status).toBe(400);
  });
});
