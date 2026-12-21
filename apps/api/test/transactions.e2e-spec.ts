import { INestApplication } from '@nestjs/common';
import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import request from 'supertest';
import { ImportTransactionsUseCase } from '../src/features/transactions/application/import-transactions.use-case';
import { IncomingTransaction } from '../src/features/transactions/application/import-transactions.command';
import { aBankDetails } from '../src/features/transactions/testing/bank-details';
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
  details: aBankDetails(),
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
          details: null,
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
        description: 'IFD*IFOOD',
        amountCents: 6490,
        occurredOn: '2026-12-17',
        institution: 'Nubank',
        accountName: 'Nubank Ultravioleta',
        accountKind: 'credit_card',
        installment: null,
        category: null,
        classificationStatus: 'unclassified',
        suggestedCategories: [],
        ignored: false,
        pending: true,
        details: aBankDetails(),
      },
      expect.objectContaining({
        displayName: 'MAGAZINELUIZA',
        installment: { number: 3, total: 10, purchasedOn: null },
        details: null,
      }),
    ]);
  });

  it('lists the credit cards', async () => {
    const response = await api().get('/api/cards');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      { id: expect.any(String), institution: 'Nubank', name: 'Nubank Ultravioleta' },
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

  it('ignores a purchase, which stays listed but out of the total, and counts it again', async () => {
    const month = { month: '2026-12' };
    const listed = await api().get('/api/transactions').query(month);
    const ifoodId = listed.body.transactions[0].id as string;

    const ignored = await api().post(`/api/transactions/${ifoodId}/ignore`);
    const whileIgnored = await api().get('/api/transactions').query(month);
    const counted = await api().post(`/api/transactions/${ifoodId}/unignore`);
    const afterwards = await api().get('/api/transactions').query(month);

    expect(ignored.status).toBe(204);
    expect(whileIgnored.body).toMatchObject({ totalCents: 3990, count: 2 });
    expect(whileIgnored.body.transactions[0]).toMatchObject({ id: ifoodId, ignored: true });
    expect(counted.status).toBe(204);
    expect(afterwards.body).toMatchObject({ totalCents: 10480 });
  });

  it('answers 404 when ignoring an unknown purchase', async () => {
    const response = await api().post(
      '/api/transactions/00000000-0000-4000-8000-000000000000/ignore',
    );

    expect(response.status).toBe(404);
  });
});
