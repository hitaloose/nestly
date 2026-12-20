import { INestApplication } from '@nestjs/common';
import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import request from 'supertest';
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

const NOW = new Date('2026-12-20T15:00:00.000Z');

// A Nubank card with a bill the bank closed and an installment purchase posted to it.
function nubankWithBills(): FakeBankItem {
  const base = nubankItem();
  return {
    ...base,
    item: { ...base.item, itemId: 'test-item-nubank' },
    transactions: [
      ...base.transactions,
      {
        pluggyTransactionId: 'nubank-magalu-3',
        pluggyAccountId: 'nubank-card',
        description: 'MAGAZINELUIZA 03/10',
        merchantName: 'Magazine Luiza',
        amountCents: 3990,
        occurredOn: '2026-11-20',
        installment: { number: 3, total: 10 },
        pluggyStatus: 'posted',
        operationType: null,
        category: null,
        receiverDocument: null,
        billId: 'pluggy-bill-dec',
        billForecastMonth: null,
      },
    ],
    bills: [
      {
        pluggyBillId: 'pluggy-bill-dec',
        pluggyAccountId: 'nubank-card',
        dueDate: '2026-12-03',
        closingDate: '2026-11-26',
        totalCents: 128460,
        paidCents: 128460,
      },
    ],
  };
}

describe('/api/card-bills (e2e)', () => {
  let container: StartedPostgreSqlContainer;
  let app: INestApplication;

  beforeAll(async () => {
    container = await startPostgresContainer();
    const bank = new FakeBankDataSource();
    bank.addItem(nubankWithBills());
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
    await request(app.getHttpServer()).post('/api/sync').expect(200);
  });

  afterAll(async () => {
    await app?.close();
    await container?.stop();
  });

  const api = () => request(app.getHttpServer());

  it('shows the bill the bank closed with its total and installments', async () => {
    const response = await api().get('/api/card-bills').query({ month: '2026-12' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      month: '2026-12',
      totalCents: 128460,
      bills: [
        {
          id: expect.any(String),
          institution: 'Nubank',
          accountName: 'Nubank Ultravioleta',
          month: '2026-12',
          closingDate: '2026-11-26',
          dueDate: '2026-12-03',
          totalCents: 128460,
          status: 'paid',
          confirmed: true,
          projected: false,
          installments: [
            {
              displayName: 'Magazine Luiza',
              number: 3,
              total: 10,
              amountCents: 3990,
              projected: false,
            },
          ],
        },
      ],
    });
  });

  it('shows the open bill of a pending purchase with the next installment projected', async () => {
    const response = await api().get('/api/card-bills').query({ month: '2027-01' });

    const [january] = response.body.bills;
    expect(january).toMatchObject({
      status: 'open',
      confirmed: false,
      projected: false,
      dueDate: '2027-01-03',
      totalCents: 6490 + 3990,
    });
    expect(january.installments).toEqual([
      expect.objectContaining({ displayName: 'Magazine Luiza', number: 4, projected: true }),
    ]);
  });

  it('projects the bills that only hold installments still to come', async () => {
    const response = await api().get('/api/card-bills').query({ month: '2027-07' });

    expect(response.body.bills).toEqual([
      expect.objectContaining({ id: null, projected: true, totalCents: 3990 }),
    ]);
  });

  it('keeps the same bills when the sync runs again', async () => {
    await api().post('/api/sync').expect(200);

    const response = await api().get('/api/card-bills').query({ month: '2027-01' });

    expect(response.body.bills).toHaveLength(1);
    expect(response.body.totalCents).toBe(6490 + 3990);
  });

  it('requires a valid month', async () => {
    expect((await api().get('/api/card-bills')).status).toBe(400);
    expect((await api().get('/api/card-bills').query({ month: '2026-13' })).status).toBe(400);
  });
});
