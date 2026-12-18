import { INestApplication } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import request from 'supertest';
import { BANK_DATA_SOURCE } from '../src/features/sync/application/ports/bank-data-source';
import { DAILY_SYNC_JOB } from '../src/features/sync/infrastructure/schedule/cron-sync-job-scheduler';
import {
  FakeBankItem,
  FakeBankDataSource,
} from '../src/features/sync/testing/fake-bank-data-source';
import { mercadoPagoItem, nubankItem } from '../src/features/sync/testing/bank-fixtures';
import { startPostgresContainer } from '../src/shared/testing/postgres-test-database';
import { createTestApp } from './create-test-app';

// createTestApp configures PLUGGY_ITEM_IDS with these two ids.
function withItemId(fake: FakeBankItem, itemId: string): FakeBankItem {
  return { ...fake, item: { ...fake.item, itemId } };
}

describe('/api/sync (e2e)', () => {
  let container: StartedPostgreSqlContainer;
  let app: INestApplication;
  let bank: FakeBankDataSource;

  beforeAll(async () => {
    container = await startPostgresContainer();
    bank = new FakeBankDataSource();
    bank.addItem(withItemId(nubankItem(), 'test-item-nubank'));
    bank.addItem(withItemId(mercadoPagoItem(), 'test-item-mercado-pago'));
    app = await createTestApp(container.getConnectionUri(), (builder) =>
      builder.overrideProvider(BANK_DATA_SOURCE).useValue(bank),
    );
  });

  afterAll(async () => {
    await app?.close();
    await container?.stop();
  });

  const api = () => request(app.getHttpServer());

  describe('manual sync', () => {
    it('imports the purchases of every connection', async () => {
      const response = await api().post('/api/sync');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ created: 2, updated: 0, syncedAt: expect.any(String) });
      const december = await api().get('/api/transactions').query({ month: '2026-12' });
      expect(december.body.transactions.map((t: { displayName: string }) => t.displayName)).toEqual(
        expect.arrayContaining(['iFood', 'Posto Shell']),
      );
      expect(december.body.count).toBe(2);
    });

    it('never duplicates when run again', async () => {
      const response = await api().post('/api/sync');

      expect(response.body).toMatchObject({ created: 0, updated: 0 });
    });

    it('answers 409 while another sync is running', async () => {
      let release: () => void = () => undefined;
      bank.holdFetchesUntil(new Promise((resolve) => (release = resolve)));

      const first = api()
        .post('/api/sync')
        .then((response) => response);
      await new Promise((resolve) => setTimeout(resolve, 50));
      const second = await api().post('/api/sync');
      release();
      bank.holdFetchesUntil(Promise.resolve());

      expect(second.status).toBe(409);
      expect(second.body.error).toBe('SyncAlreadyRunningError');
      expect((await first).status).toBe(200);
    });
  });

  it('lists the connections with their last sync', async () => {
    const response = await api().get('/api/sync/connections');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      {
        itemId: 'test-item-mercado-pago',
        institution: 'Mercado Pago',
        status: 'needs_action',
        lastSyncedAt: expect.any(String),
        consentExpiresAt: null,
      },
      {
        itemId: 'test-item-nubank',
        institution: 'Nubank',
        status: 'active',
        lastSyncedAt: expect.any(String),
        consentExpiresAt: '2027-03-12T00:00:00.000Z',
      },
    ]);
  });

  describe('schedule', () => {
    it('starts at 07:00 with the daily job registered', async () => {
      const response = await api().get('/api/sync/schedule');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ time: '07:00', nextRunAt: expect.any(String) });
      const job = app.get(SchedulerRegistry).getCronJob(DAILY_SYNC_JOB);
      expect(job.cronTime.source).toBe('0 7 * * *');
    });

    it('changes the time and reschedules the job', async () => {
      const response = await api().put('/api/sync/schedule').send({ time: '21:30' });

      expect(response.status).toBe(200);
      expect(response.body.time).toBe('21:30');
      expect((await api().get('/api/sync/schedule')).body.time).toBe('21:30');
      const job = app.get(SchedulerRegistry).getCronJob(DAILY_SYNC_JOB);
      expect(job.cronTime.source).toBe('30 21 * * *');
    });

    it('rejects an invalid time', async () => {
      const response = await api().put('/api/sync/schedule').send({ time: '25:00' });

      expect(response.status).toBe(422);
      expect(response.body.error).toBe('InvalidDailyScheduleTimeError');
    });

    it('rejects a missing time', async () => {
      const response = await api().put('/api/sync/schedule').send({});

      expect(response.status).toBe(400);
    });
  });
});
