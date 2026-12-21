import { INestApplication } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import request from 'supertest';
import { TELEGRAM_MESSAGE_SENDER } from '../src/features/daily-report/infrastructure/telegram/telegram-bot-api';
import { RecordingTelegramSender } from '../src/features/daily-report/testing/recording-telegram-sender';
import { DailyReportOnScheduledSync } from '../src/features/daily-report/infrastructure/sync/daily-report-on-scheduled-sync';
import { BANK_DATA_SOURCE } from '../src/features/sync/application/ports/bank-data-source';
import { DAILY_SYNC_JOB } from '../src/features/sync/infrastructure/schedule/cron-sync-job-scheduler';
import { mercadoPagoItem, nubankItem } from '../src/features/sync/testing/bank-fixtures';
import {
  FakeBankDataSource,
  FakeBankItem,
} from '../src/features/sync/testing/fake-bank-data-source';
import { startPostgresContainer } from '../src/shared/testing/postgres-test-database';
import { createTestApp, TEST_TELEGRAM_CHAT_IDS } from './create-test-app';

// createTestApp configures PLUGGY_ITEM_IDS with these two ids.
function withItemId(fake: FakeBankItem, itemId: string): FakeBankItem {
  return { ...fake, item: { ...fake.item, itemId } };
}

describe('/api/daily-report (e2e)', () => {
  let container: StartedPostgreSqlContainer;
  let app: INestApplication;
  let telegram: RecordingTelegramSender;
  let bank: FakeBankDataSource;

  beforeAll(async () => {
    container = await startPostgresContainer();
    bank = new FakeBankDataSource();
    bank.addItem(withItemId(nubankItem(), 'test-item-nubank'));
    bank.addItem(withItemId(mercadoPagoItem(), 'test-item-mercado-pago'));
    app = await createTestApp(container.getConnectionUri(), (builder) =>
      builder.overrideProvider(BANK_DATA_SOURCE).useValue(bank),
    );
    telegram = app.get(TELEGRAM_MESSAGE_SENDER);
  });

  beforeEach(() => {
    telegram.sent.length = 0;
    telegram.failingChats.clear();
  });

  afterAll(async () => {
    await app?.close();
    await container?.stop();
  });

  const api = () => request(app.getHttpServer());

  it('tells how many chats get the report', async () => {
    const response = await api().get('/api/daily-report/status');

    expect(response.body).toEqual({ configured: true, chatCount: 2 });
  });

  it('sends the report before the first sync', async () => {
    const response = await api().post('/api/daily-report/send');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ sentTo: 2, failedTo: 0 });
    expect(telegram.sent.map(({ chatId }) => chatId)).toEqual(TEST_TELEGRAM_CHAT_IDS);
    expect(telegram.sent[0]?.html).toContain('🛒 Ainda não sincronizado');
  });

  async function runDailySync(): Promise<void> {
    await app.get(SchedulerRegistry).getCronJob(DAILY_SYNC_JOB).fireOnTick();
    await app.get(DailyReportOnScheduledSync).whenIdle();
  }

  it('sends the report by itself after the daily sync found new purchases', async () => {
    await runDailySync();

    expect(telegram.sent.map(({ chatId }) => chatId)).toEqual(TEST_TELEGRAM_CHAT_IDS);
    expect(telegram.sent[0]?.html).toContain('🛒 <b>2 compras novas</b>');
  });

  it('lists the purchases of the last sync', async () => {
    await api().post('/api/daily-report/send').expect(200);

    const html = telegram.sent[0]?.html ?? '';
    expect(html).toContain('🛒 <b>2 compras novas</b>');
    expect(html).toContain('iFood');
    expect(html).toContain('Posto Shell');
    expect(html).toContain('🔮 <b>Próximos meses</b>');
  });

  it('counts the chats Telegram refused', async () => {
    telegram.failingChats.add('test-chat-1');

    const response = await api().post('/api/daily-report/send');

    expect(response.body).toEqual({ sentTo: 1, failedTo: 1 });
  });

  it('sends nothing by itself when the daily sync found no new purchase', async () => {
    await runDailySync();

    expect(telegram.sent).toEqual([]);
  });

  it('warns when the daily sync failed', async () => {
    bank.failNextFetch(new Error('Pluggy is down'));

    await runDailySync();

    expect(telegram.sent).toHaveLength(2);
    expect(telegram.sent[0]?.html).toContain('Não consegui sincronizar hoje');
  });
});
