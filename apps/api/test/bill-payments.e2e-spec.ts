import { INestApplication } from '@nestjs/common';
import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import request from 'supertest';
import {
  CategoryResponse,
  MonthlyEntryListResponse,
  MonthlyEntryResponse,
  PaymentCandidateResponse,
  TransactionListResponse,
} from '@nestly/shared';
import { ImportTransactionsUseCase } from '../src/features/transactions/application/import-transactions.use-case';
import { IncomingTransaction } from '../src/features/transactions/application/import-transactions.command';
import { CLOCK } from '../src/shared/domain/clock';
import { FakeClock } from '../src/shared/testing/fake-clock';
import { startPostgresContainer } from '../src/shared/testing/postgres-test-database';
import { createTestApp } from './create-test-app';

/** 2026-12-19 in São Paulo: the current month is December 2026. */
const NOW = new Date('2026-12-19T12:00:00.000Z');
const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

const RENT_PIX: IncomingTransaction = {
  pluggyTransactionId: 'pluggy-rent-pix',
  pluggyAccountId: 'pluggy-nubank-checking',
  description: 'Pix Imobiliária Lar',
  merchantName: null,
  amountCents: 180000,
  occurredOn: '2026-11-30',
  installment: null,
  pluggyStatus: 'posted',
};

describe('bill payments (e2e)', () => {
  let container: StartedPostgreSqlContainer;
  let app: INestApplication;
  let rentEntry: MonthlyEntryResponse;
  let energyEntry: MonthlyEntryResponse;
  let rentPixId: string;
  let boletoId: string;

  beforeAll(async () => {
    container = await startPostgresContainer();
    app = await createTestApp(container.getConnectionUri(), (builder) =>
      builder.overrideProvider(CLOCK).useValue(new FakeClock(NOW)),
    );
    await importPurchases();
    await createRecurringExpenses();
    const december = await listMonth('2026-12');
    rentEntry = december.entries.find((entry) => entry.name === 'Aluguel')!;
    energyEntry = december.entries.find((entry) => entry.name === 'Energia')!;
  });

  afterAll(async () => {
    await app?.close();
    await container?.stop();
  });

  const api = () => request(app.getHttpServer());
  const listMonth = async (month: string): Promise<MonthlyEntryListResponse> =>
    (await api().get(`/api/monthly-entries?month=${month}`)).body;
  const entryNamed = async (name: string): Promise<MonthlyEntryResponse | undefined> =>
    (await listMonth('2026-12')).entries.find((entry) => entry.name === name);

  async function importPurchases(): Promise<void> {
    await app.get(ImportTransactionsUseCase).execute({
      accounts: [
        {
          pluggyAccountId: 'pluggy-nubank-checking',
          institution: 'Nubank',
          kind: 'checking',
          name: 'Conta Nubank',
        },
      ],
      transactions: [
        RENT_PIX,
        {
          ...RENT_PIX,
          pluggyTransactionId: 'pluggy-energy-boleto',
          description: 'Boleto Enel',
          amountCents: 25130,
          occurredOn: '2026-12-18',
        },
        {
          ...RENT_PIX,
          pluggyTransactionId: 'pluggy-old',
          description: 'Pix antigo',
          occurredOn: '2026-10-05',
        },
      ],
    });
    const november: TransactionListResponse = (
      await api().get('/api/transactions').query({ month: '2026-11' })
    ).body;
    const december: TransactionListResponse = (
      await api().get('/api/transactions').query({ month: '2026-12' })
    ).body;
    rentPixId = november.transactions[0]!.id;
    boletoId = december.transactions[0]!.id;
  }

  async function createRecurringExpenses(): Promise<void> {
    const categories: CategoryResponse[] = (await api().get('/api/categories')).body;
    const homeId = categories.find((category) => category.name === 'Moradia')?.id;
    const base = { categoryId: homeId, startMonth: '2026-01' };
    await api()
      .post('/api/recurring')
      .send({ ...base, name: 'Aluguel', kind: 'fixed', dueDay: 5, amountCents: 180000 });
    await api()
      .post('/api/recurring')
      .send({ ...base, name: 'Energia', kind: 'estimated', dueDay: 20, amountCents: 23000 });
  }

  it('lists the purchases that may have paid a bill, closest amount first', async () => {
    const response = await api().get(`/api/monthly-entries/${rentEntry.id}/payment-candidates`);

    expect(response.status).toBe(200);
    const candidates: PaymentCandidateResponse[] = response.body;
    expect(candidates).toEqual([
      {
        transactionId: rentPixId,
        displayName: 'Pix Imobiliária Lar',
        amountCents: 180000,
        occurredOn: '2026-11-30',
        institution: 'Nubank',
      },
      expect.objectContaining({ transactionId: boletoId }),
    ]);
  });

  it('pays the rent with the Pix and shows it on the bill', async () => {
    const response = await api()
      .put(`/api/monthly-entries/${rentEntry.id}/payment`)
      .send({ transactionId: rentPixId });

    expect(response.status).toBe(204);
    expect(await entryNamed('Aluguel')).toMatchObject({
      status: 'settled',
      actualCents: 180000,
      payment: { transactionId: rentPixId, displayName: 'Pix Imobiliária Lar' },
    });
    expect((await entryNamed('Energia'))?.payment).toBeNull();
  });

  it('tells the purchases screen which purchase of a month paid a bill', async () => {
    const response = await api().get('/api/bill-payments').query({ month: '2026-11' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      { transactionId: rentPixId, monthlyEntryId: rentEntry.id, name: 'Aluguel' },
    ]);
  });

  it('answers 409 when the purchase already pays another bill', async () => {
    const response = await api()
      .put(`/api/monthly-entries/${energyEntry.id}/payment`)
      .send({ transactionId: rentPixId });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe('PurchaseAlreadyPaysAnotherBillError');
  });

  it('settles an estimated bill with the amount of the boleto', async () => {
    await api()
      .put(`/api/monthly-entries/${energyEntry.id}/payment`)
      .send({ transactionId: boletoId });

    expect((await entryNamed('Energia'))?.actualCents).toBe(25130);
  });

  it('unlinks the purchase and keeps the bill settled', async () => {
    const response = await api().delete(`/api/monthly-entries/${energyEntry.id}/payment`);

    expect(response.status).toBe(204);
    expect(await entryNamed('Energia')).toMatchObject({ status: 'settled', payment: null });
  });

  it('answers 422 for a purchase too far from the bill and 404 for unknown ids', async () => {
    const november: TransactionListResponse = (
      await api().get('/api/transactions').query({ month: '2026-10' })
    ).body;
    const oldPixId = november.transactions[0]!.id;

    const tooFar = await api()
      .put(`/api/monthly-entries/${energyEntry.id}/payment`)
      .send({ transactionId: oldPixId });
    const unknownPurchase = await api()
      .put(`/api/monthly-entries/${energyEntry.id}/payment`)
      .send({ transactionId: UNKNOWN_ID });
    const unknownEntry = await api().get(`/api/monthly-entries/${UNKNOWN_ID}/payment-candidates`);

    expect(tooFar.status).toBe(422);
    expect(unknownPurchase.status).toBe(404);
    expect(unknownEntry.status).toBe(404);
  });

  it('answers 400 for a malformed transaction id or month', async () => {
    const badId = await api()
      .put(`/api/monthly-entries/${energyEntry.id}/payment`)
      .send({ transactionId: 'not-a-uuid' });
    const badMonth = await api().get('/api/bill-payments').query({ month: '2026-13x' });

    expect(badId.status).toBe(400);
    expect(badMonth.status).toBe(400);
  });
});
