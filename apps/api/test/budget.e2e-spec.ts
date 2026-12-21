import { INestApplication } from '@nestjs/common';
import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import request from 'supertest';
import { CategoryResponse, MonthBudgetResponse, TransactionListResponse } from '@nestly/shared';
import { ImportTransactionsUseCase } from '../src/features/transactions/application/import-transactions.use-case';
import { IncomingTransaction } from '../src/features/transactions/application/import-transactions.command';
import { CLOCK } from '../src/shared/domain/clock';
import { FakeClock } from '../src/shared/testing/fake-clock';
import { startPostgresContainer } from '../src/shared/testing/postgres-test-database';
import { createTestApp } from './create-test-app';

/** 2026-12-19 in São Paulo: the current month is December 2026. */
const NOW = new Date('2026-12-19T12:00:00.000Z');
const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

const CARREFOUR: IncomingTransaction = {
  pluggyTransactionId: 'pluggy-carrefour',
  pluggyAccountId: 'pluggy-nubank-card',
  description: 'CARREFOUR',
  merchantName: 'Carrefour',
  amountCents: 104000,
  occurredOn: '2026-12-16',
  installment: null,
  pluggyStatus: 'pending',
};

describe('budget (e2e)', () => {
  let container: StartedPostgreSqlContainer;
  let app: INestApplication;
  let categoryIds: Map<string, string>;

  beforeAll(async () => {
    container = await startPostgresContainer();
    app = await createTestApp(container.getConnectionUri(), (builder) =>
      builder.overrideProvider(CLOCK).useValue(new FakeClock(NOW)),
    );
    const categories: CategoryResponse[] = (await api().get('/api/categories')).body;
    categoryIds = new Map(categories.map((category) => [category.name, category.id]));
    await importPurchases();
    await api()
      .post('/api/recurring')
      .send({
        name: 'Aluguel',
        kind: 'fixed',
        categoryId: idOf('Moradia'),
        dueDay: 5,
        startMonth: '2026-01',
        amountCents: 180000,
      });
  });

  afterAll(async () => {
    await app?.close();
    await container?.stop();
  });

  const api = () => request(app.getHttpServer());
  const idOf = (name: string) => categoryIds.get(name) ?? '';
  const getBudget = async (month: string): Promise<MonthBudgetResponse> =>
    (await api().get('/api/budget').query({ month })).body;

  async function importPurchases(): Promise<void> {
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
        CARREFOUR,
        {
          ...CARREFOUR,
          pluggyTransactionId: 'pluggy-ifood',
          merchantName: 'iFood',
          amountCents: 6490,
        },
      ],
    });
    const december: TransactionListResponse = (
      await api().get('/api/transactions').query({ month: '2026-12' })
    ).body;
    const carrefour = december.transactions.find(
      (purchase) => purchase.displayName === 'Carrefour',
    );
    await api()
      .post(`/api/transactions/${carrefour?.id}/category`)
      .send({ categoryId: idOf('Mercado'), rememberMerchant: false });
  }

  it('sets a category limit and lists the limits in force', async () => {
    const response = await api()
      .put(`/api/budget/limits/${idOf('Mercado')}`)
      .send({ amountCents: 120000 });

    expect(response.status).toBe(204);
    expect((await api().get('/api/budget/limits')).body).toEqual([
      { categoryId: idOf('Mercado'), amountCents: 120000 },
    ]);
  });

  it('builds the month budget from purchases and recurring entries', async () => {
    const budget = await getBudget('2026-12');

    expect(budget).toEqual({
      month: '2026-12',
      plannedCents: 120000,
      spentCents: 104000 + 6490 + 180000,
      freeCents: 120000 - (104000 + 6490 + 180000),
      limited: [
        {
          category: { id: idOf('Mercado'), name: 'Mercado', color: '#2A5F96' },
          limitCents: 120000,
          spentCents: 104000,
          status: 'near_limit',
        },
      ],
      unlimited: [
        {
          category: { id: idOf('Moradia'), name: 'Moradia', color: '#0F5E54' },
          limitCents: null,
          spentCents: 180000,
          status: null,
        },
      ],
      uncategorizedCents: 6490,
    });
  });

  it('lists what makes up the total of a category', async () => {
    const market = await api()
      .get(`/api/budget/categories/${idOf('Mercado')}`)
      .query({ month: '2026-12' });
    const home = await api()
      .get(`/api/budget/categories/${idOf('Moradia')}`)
      .query({ month: '2026-12' });

    expect(market.status).toBe(200);
    expect(market.body).toMatchObject({
      month: '2026-12',
      category: { id: idOf('Mercado'), name: 'Mercado', color: '#2A5F96' },
      limitCents: 120000,
      spentCents: 104000,
      status: 'near_limit',
      purchases: [{ displayName: 'Carrefour', amountCents: 104000 }],
      bills: [],
    });
    expect(home.body).toMatchObject({
      limitCents: null,
      spentCents: 180000,
      status: null,
      purchases: [],
      bills: [{ name: 'Aluguel', dueDate: '2026-12-05', expectedCents: 180000 }],
    });
  });

  it('lists the purchases without a category', async () => {
    const response = await api().get('/api/budget/uncategorized').query({ month: '2026-12' });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      category: null,
      spentCents: 6490,
      purchases: [{ displayName: 'iFood' }],
      bills: [],
    });
  });

  it('answers 404 for the spending of an unknown category', async () => {
    const response = await api()
      .get(`/api/budget/categories/${UNKNOWN_ID}`)
      .query({ month: '2026-12' });

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('CategoryNotFoundError');
  });

  it('removes a limit from the current month on', async () => {
    await api()
      .put(`/api/budget/limits/${idOf('Lazer')}`)
      .send({ amountCents: 40000 });

    const response = await api()
      .put(`/api/budget/limits/${idOf('Lazer')}`)
      .send({ amountCents: null });

    expect(response.status).toBe(204);
    expect((await getBudget('2026-12')).limited.map((row) => row.category.name)).toEqual([
      'Mercado',
    ]);
  });

  it('answers 422 for an archived or unknown category', async () => {
    await api().post(`/api/categories/${idOf('Outros')}/archive`);

    const archived = await api()
      .put(`/api/budget/limits/${idOf('Outros')}`)
      .send({ amountCents: 1 });
    const unknown = await api().put(`/api/budget/limits/${UNKNOWN_ID}`).send({ amountCents: 1 });

    expect(archived.status).toBe(422);
    expect(archived.body.error).toBe('InactiveCategoryError');
    expect(unknown.status).toBe(422);
  });

  it('answers 400 for a malformed amount, category id or month', async () => {
    const limitUrl = `/api/budget/limits/${idOf('Mercado')}`;

    expect((await api().put(limitUrl).send({ amountCents: -1 })).status).toBe(400);
    expect((await api().put(limitUrl).send({ amountCents: 10.5 })).status).toBe(400);
    expect((await api().put(limitUrl).send({})).status).toBe(400);
    expect((await api().put('/api/budget/limits/not-a-uuid').send({ amountCents: 1 })).status).toBe(
      400,
    );
    expect((await api().get('/api/budget')).status).toBe(400);
  });
});
