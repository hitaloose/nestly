import { INestApplication } from '@nestjs/common';
import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import request from 'supertest';
import {
  CardResponse,
  CategoryResponse,
  MonthlyEntryListResponse,
  PaymentCandidateResponse,
  RecurringExpenseResponse,
} from '@nestly/shared';
import { BANK_DATA_SOURCE } from '../src/features/sync/application/ports/bank-data-source';
import { mercadoPagoItem, nubankItem } from '../src/features/sync/testing/bank-fixtures';
import {
  FakeBankDataSource,
  FakeBankItem,
} from '../src/features/sync/testing/fake-bank-data-source';
import { CLOCK } from '../src/shared/domain/clock';
import { FakeClock } from '../src/shared/testing/fake-clock';
import { startPostgresContainer } from '../src/shared/testing/postgres-test-database';
import { createTestApp } from './create-test-app';

/** 2026-12-19 in São Paulo: the current month is December 2026. */
const NOW = new Date('2026-12-19T12:00:00.000Z');
const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

// createTestApp configures PLUGGY_ITEM_IDS with these two ids.
function withItemId(fake: FakeBankItem, itemId: string): FakeBankItem {
  return { ...fake, item: { ...fake.item, itemId } };
}

describe('recurring expenses charged to a card (e2e)', () => {
  let container: StartedPostgreSqlContainer;
  let app: INestApplication;
  let nubank: FakeBankItem;
  let card: CardResponse;
  let subscriptionsId: string;

  beforeAll(async () => {
    container = await startPostgresContainer();
    const bank = new FakeBankDataSource();
    nubank = withItemId(nubankItem(), 'test-item-nubank');
    bank.addItem(nubank);
    bank.addItem(withItemId(mercadoPagoItem(), 'test-item-mercado-pago'));
    app = await createTestApp(container.getConnectionUri(), (builder) =>
      builder
        .overrideProvider(CLOCK)
        .useValue(new FakeClock(NOW))
        .overrideProvider(BANK_DATA_SOURCE)
        .useValue(bank),
    );
    chargeNetflix('netflix-nov', '2026-11-10', 4490);
    await api().post('/api/sync');
    [card] = (await api().get('/api/cards')).body;
    const categories: CategoryResponse[] = (await api().get('/api/categories')).body;
    subscriptionsId = categories.find(({ name }) => name === 'Assinaturas')!.id;
  });

  afterAll(async () => {
    await app?.close();
    await container?.stop();
  });

  const api = () => request(app.getHttpServer());

  function chargeNetflix(id: string, occurredOn: string, amountCents: number): void {
    nubank.transactions.push({
      ...nubank.transactions[0]!,
      pluggyTransactionId: id,
      description: 'NETFLIX.COM',
      merchantName: null,
      amountCents,
      occurredOn,
    });
  }

  const netflix = () => ({
    name: 'Netflix',
    kind: 'fixed',
    categoryId: subscriptionsId,
    dueDay: 10,
    startMonth: '2026-11',
    amountCents: 4490,
    cardAccountId: card.id,
  });

  it('lists the latest purchase of each merchant of a card', async () => {
    const response = await api()
      .get('/api/recurring/card-charges')
      .query({ cardAccountId: card.id });

    expect(response.status).toBe(200);
    const options: PaymentCandidateResponse[] = response.body;
    expect(options.map(({ displayName }) => displayName)).toEqual(['iFood', 'NETFLIX.COM']);
  });

  it('creates an expense on the card, recognized by an earlier charge', async () => {
    const options: PaymentCandidateResponse[] = (
      await api().get('/api/recurring/card-charges').query({ cardAccountId: card.id })
    ).body;
    const charge = options.find(({ displayName }) => displayName === 'NETFLIX.COM')!;

    const response = await api()
      .post('/api/recurring')
      .send({ ...netflix(), chargeTransactionId: charge.transactionId });

    expect(response.status).toBe(201);
    const [expense]: RecurringExpenseResponse[] = (await api().get('/api/recurring')).body;
    expect(expense?.card).toEqual({
      accountId: card.id,
      institution: 'Nubank',
      name: 'Nubank Ultravioleta',
      merchantName: 'NETFLIX.COM',
    });
  });

  it('pays the bill of the month when the charge arrives in a sync, counting it once', async () => {
    const waiting: MonthlyEntryListResponse = (
      await api().get('/api/monthly-entries').query({ month: '2026-12' })
    ).body;
    expect(waiting.openCount).toBe(0);
    expect(waiting.entries[0]).toMatchObject({
      awaitingCharge: true,
      card: { institution: 'Nubank', merchantName: 'NETFLIX.COM' },
    });
    const spentBefore = (await api().get('/api/budget').query({ month: '2026-12' })).body
      .spentCents;
    chargeNetflix('netflix-dec', '2026-12-11', 4990);

    await api().post('/api/sync');

    const december: MonthlyEntryListResponse = (
      await api().get('/api/monthly-entries').query({ month: '2026-12' })
    ).body;
    expect(december.entries[0]).toMatchObject({
      name: 'Netflix',
      status: 'settled',
      expectedCents: 4490,
      actualCents: 4990,
      payment: { displayName: 'NETFLIX.COM', occurredOn: '2026-12-11' },
    });
    const spentAfter = (await api().get('/api/budget').query({ month: '2026-12' })).body.spentCents;
    expect(spentAfter - spentBefore).toBe(500);
  });

  it('answers 404 for an unknown card and 400 for a malformed one', async () => {
    const unknown = await api()
      .post('/api/recurring')
      .send({ ...netflix(), cardAccountId: UNKNOWN_ID });
    const malformed = await api().get('/api/recurring/card-charges').query({ cardAccountId: 'x' });

    expect(unknown.status).toBe(404);
    expect(unknown.body.error).toBe('RecurringCardNotFoundError');
    expect(malformed.status).toBe(400);
  });

  it('takes the expense off the card and puts it back', async () => {
    const [expense]: RecurringExpenseResponse[] = (await api().get('/api/recurring')).body;
    const patch = (body: object) => api().patch(`/api/recurring/${expense!.id}`).send(body);

    expect((await patch({ cardAccountId: null })).status).toBe(204);
    const [without]: RecurringExpenseResponse[] = (await api().get('/api/recurring')).body;
    expect(without?.card).toBeNull();

    expect((await patch({ cardAccountId: card.id })).status).toBe(204);
    const [onCard]: RecurringExpenseResponse[] = (await api().get('/api/recurring')).body;
    expect(onCard?.card).toMatchObject({ accountId: card.id, merchantName: null });
  });
});
