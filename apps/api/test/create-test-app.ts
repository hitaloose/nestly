import { INestApplication } from '@nestjs/common';
import { Test, TestingModuleBuilder } from '@nestjs/testing';
import { configureApp } from '../src/configure-app';
import { TRANSACTION_CLASSIFIER } from '../src/features/classification/application/ports/transaction-classifier';
import { FakeTransactionClassifier } from '../src/features/classification/testing/fake-transaction-classifier';
import { TELEGRAM_MESSAGE_SENDER } from '../src/features/daily-report/infrastructure/telegram/telegram-bot-api';
import { RecordingTelegramSender } from '../src/features/daily-report/testing/recording-telegram-sender';

/** createTestApp sends the daily report to these chats, through a RecordingTelegramSender. */
export const TEST_TELEGRAM_CHAT_IDS = ['test-chat-1', 'test-chat-2'];

export type CustomizeTestModule = (builder: TestingModuleBuilder) => TestingModuleBuilder;

export async function createTestApp(
  databaseUrl: string,
  customize: CustomizeTestModule = (builder) => builder,
): Promise<INestApplication> {
  process.env.DATABASE_URL = databaseUrl;
  setFakePluggyEnvironment();
  setFakeTelegramEnvironment();
  // Imported lazily because ConfigModule validates the environment when AppModule loads.
  const { AppModule } = await import('../src/app.module');
  const moduleRef = await customize(
    withoutTelegram(withoutClaude(Test.createTestingModule({ imports: [AppModule] }))),
  ).compile();
  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}

// Real credentials from the root .env must never reach tests; process env wins over the file.
function setFakePluggyEnvironment(): void {
  process.env.PLUGGY_CLIENT_ID = 'test-client-id';
  process.env.PLUGGY_CLIENT_SECRET = 'test-client-secret';
  process.env.PLUGGY_ITEM_IDS = 'test-item-nubank,test-item-mercado-pago';
}

// Every sync starts a classification, which must never reach the real Claude from a test.
function withoutClaude(builder: TestingModuleBuilder): TestingModuleBuilder {
  return builder.overrideProvider(TRANSACTION_CLASSIFIER).useValue(new FakeTransactionClassifier());
}

// The real bot token from the root .env must never reach tests either.
function setFakeTelegramEnvironment(): void {
  process.env.TELEGRAM_NESTLY_BOT_TOKEN = 'test-bot-token';
  process.env.TELEGRAM_CHAT_IDS = TEST_TELEGRAM_CHAT_IDS.join(',');
}

function withoutTelegram(builder: TestingModuleBuilder): TestingModuleBuilder {
  return builder.overrideProvider(TELEGRAM_MESSAGE_SENDER).useValue(new RecordingTelegramSender());
}
