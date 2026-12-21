import { INestApplication } from '@nestjs/common';
import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import request from 'supertest';
import {
  CategoryResponse,
  CreateRecurringExpenseRequest,
  FORECAST_MONTH_COUNT,
  ForecastResponse,
  MonthlyEntryListResponse,
  TransactionListResponse,
} from '@nestly/shared';
import { BANK_DATA_SOURCE } from '../src/features/sync/application/ports/bank-data-source';
import {
  mercadoPagoItem,
  nubankItemWithClosedBill,
} from '../src/features/sync/testing/bank-fixtures';
import { FakeBankDataSource } from '../src/features/sync/testing/fake-bank-data-source';
import { CLOCK } from '../src/shared/domain/clock';
import { FakeClock } from '../src/shared/testing/fake-clock';
import { startPostgresContainer } from '../src/shared/testing/postgres-test-database';
import { createTestApp } from './create-test-app';

/** 2026-12-20 in São Paulo: the forecast starts in January 2027. */
const NOW = new Date('2026-12-20T15:00:00.000Z');
const IFOOD_CENTS = 6490;
const MAGALU_INSTALLMENT_CENTS = 3990;
const RENT_CENTS = 195000;
const ENERGY_CENTS = 25000;
const GROCERIES_LIMIT_CENTS = 150000;

describe('/api/forecast (e2e)', () => {
  let container: StartedPostgreSqlContainer;
  let app: INestApplication;

  beforeAll(async () => {
    container = await startPostgresContainer();
    const bank = new FakeBankDataSource();
    const nubank = nubankItemWithClosedBill();
    bank.addItem({ ...nubank, item: { ...nubank.item, itemId: 'test-item-nubank' } });
    const mercadoPago = mercadoPagoItem();
    bank.addItem({
      ...mercadoPago,
      item: { ...mercadoPago.item, itemId: 'test-item-mercado-pago' },
    });
    app = await createTestApp(container.getConnectionUri(), (builder) =>
      builder
        .overrideProvider(BANK_DATA_SOURCE)
        .useValue(bank)
        .overrideProvider(CLOCK)
        .useValue(new FakeClock(NOW)),
    );
    await api().post('/api/sync').expect(200);
    await registerRecurringExpenses();
    await payIfoodClubWithTheCardPurchase();
    await api()
      .put(`/api/budget/limits/${await categoryId('Mercado')}`)
      .send({ amountCents: GROCERIES_LIMIT_CENTS })
      .expect(204);
  });

  afterAll(async () => {
    await app?.close();
    await container?.stop();
  });

  const api = () => request(app.getHttpServer());

  async function categoryId(name: string): Promise<string> {
    const categories: CategoryResponse[] = (await api().get('/api/categories')).body;
    return categories.find((category) => category.name === name)!.id;
  }

  async function registerRecurring(request: Omit<CreateRecurringExpenseRequest, 'startMonth'>) {
    await api()
      .post('/api/recurring')
      .send({ ...request, startMonth: '2026-12' })
      .expect(201);
  }

  async function registerRecurringExpenses(): Promise<void> {
    const housing = await categoryId('Moradia');
    await registerRecurring({
      name: 'Aluguel',
      kind: 'fixed',
      categoryId: housing,
      dueDay: 5,
      amountCents: RENT_CENTS,
    });
    await registerRecurring({
      name: 'iFood Clube',
      kind: 'fixed',
      categoryId: await categoryId('Assinaturas'),
      dueDay: 17,
      amountCents: IFOOD_CENTS,
    });
    await registerRecurring({
      name: 'Energia',
      kind: 'estimated',
      categoryId: await categoryId('Contas da casa'),
      dueDay: 20,
      amountCents: ENERGY_CENTS,
    });
  }

  // The iFood purchase sits in January's bill and paid December's iFood Clube entry.
  async function payIfoodClubWithTheCardPurchase(): Promise<void> {
    const december: MonthlyEntryListResponse = (
      await api().get('/api/monthly-entries').query({ month: '2026-12' })
    ).body;
    const entry = december.entries.find(({ name }) => name === 'iFood Clube')!;
    const purchases: TransactionListResponse = (
      await api().get('/api/transactions').query({ month: '2026-12' })
    ).body;
    const ifood = purchases.transactions.find(({ displayName }) => displayName === 'iFood')!;
    await api()
      .put(`/api/monthly-entries/${entry.id}/payment`)
      .send({ transactionId: ifood.id })
      .expect(204);
  }

  it('forecasts the coming months, starting with the next one', async () => {
    const response = await api().get('/api/forecast');

    expect(response.status).toBe(200);
    const { months } = response.body as ForecastResponse;
    expect(months).toHaveLength(FORECAST_MONTH_COUNT);
    expect(months[0]?.month).toBe('2027-01');
  });

  it('adds up the open bill, less the purchase that paid a bill, and the recurring expenses', async () => {
    const { months } = (await api().get('/api/forecast')).body as ForecastResponse;

    expect(months[0]).toEqual({
      month: '2027-01',
      totalCents: MAGALU_INSTALLMENT_CENTS + RENT_CENTS + IFOOD_CENTS + ENERGY_CENTS,
      plannedCents: GROCERIES_LIMIT_CENTS,
      cards: {
        totalCents: MAGALU_INSTALLMENT_CENTS,
        bills: [
          {
            institution: 'Nubank',
            accountName: 'Nubank Ultravioleta',
            closingDate: '2026-12-27',
            dueDate: '2027-01-03',
            totalCents: MAGALU_INSTALLMENT_CENTS + IFOOD_CENTS,
            projected: false,
          },
        ],
        paidByRecurring: { totalCents: IFOOD_CENTS, count: 1 },
        ignored: { totalCents: 0, count: 0 },
      },
      fixed: {
        totalCents: RENT_CENTS + IFOOD_CENTS,
        charges: [
          { name: 'Aluguel', amountCents: RENT_CENTS },
          { name: 'iFood Clube', amountCents: IFOOD_CENTS },
        ],
      },
      estimated: {
        totalCents: ENERGY_CENTS,
        charges: [{ name: 'Energia', amountCents: ENERGY_CENTS }],
      },
      installments: [
        {
          displayName: 'Magazine Luiza',
          number: 4,
          total: 10,
          amountCents: MAGALU_INSTALLMENT_CENTS,
        },
      ],
    });
  });

  it('projects the bills of later months from the installments still to come', async () => {
    const { months } = (await api().get('/api/forecast')).body as ForecastResponse;
    const july = months.find(({ month }) => month === '2027-07');

    expect(july?.cards.bills).toEqual([
      expect.objectContaining({ projected: true, totalCents: MAGALU_INSTALLMENT_CENTS }),
    ]);
    expect(july?.installments).toEqual([expect.objectContaining({ number: 10, total: 10 })]);
  });
});
