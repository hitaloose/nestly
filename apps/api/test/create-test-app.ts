import { INestApplication } from '@nestjs/common';
import { Test, TestingModuleBuilder } from '@nestjs/testing';
import { configureApp } from '../src/configure-app';
import { TRANSACTION_CLASSIFIER } from '../src/features/classification/application/ports/transaction-classifier';
import { FakeTransactionClassifier } from '../src/features/classification/testing/fake-transaction-classifier';

export type CustomizeTestModule = (builder: TestingModuleBuilder) => TestingModuleBuilder;

export async function createTestApp(
  databaseUrl: string,
  customize: CustomizeTestModule = (builder) => builder,
): Promise<INestApplication> {
  process.env.DATABASE_URL = databaseUrl;
  setFakePluggyEnvironment();
  // Imported lazily because ConfigModule validates the environment when AppModule loads.
  const { AppModule } = await import('../src/app.module');
  const moduleRef = await customize(
    withoutClaude(Test.createTestingModule({ imports: [AppModule] })),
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
