import { INestApplication } from '@nestjs/common';
import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import request from 'supertest';
import { CategoryResponse, TransactionResponse } from '@nestly/shared';
import { CategoryOption } from '../src/features/classification/application/ports/transaction-classifier';
import { TRANSACTION_CLASSIFIER } from '../src/features/classification/application/ports/transaction-classifier';
import { BackgroundClassificationTrigger } from '../src/features/classification/infrastructure/sync/background-classification-trigger';
import { FakeTransactionClassifier } from '../src/features/classification/testing/fake-transaction-classifier';
import { BANK_DATA_SOURCE } from '../src/features/sync/application/ports/bank-data-source';
import { mercadoPagoItem, nubankItem } from '../src/features/sync/testing/bank-fixtures';
import {
  FakeBankDataSource,
  FakeBankItem,
} from '../src/features/sync/testing/fake-bank-data-source';
import { startPostgresContainer } from '../src/shared/testing/postgres-test-database';
import { createTestApp } from './create-test-app';

const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

function withItemId(fake: FakeBankItem, itemId: string): FakeBankItem {
  return { ...fake, item: { ...fake.item, itemId } };
}

function idNamed(categories: readonly CategoryOption[], name: string): string {
  const category = categories.find((each) => each.name === name);
  if (!category) {
    throw new Error(`No category named ${name}`);
  }
  return category.id;
}

describe('classification (e2e)', () => {
  let container: StartedPostgreSqlContainer;
  let app: INestApplication;

  beforeAll(async () => {
    container = await startPostgresContainer();
    const bank = new FakeBankDataSource();
    bank.addItem(withItemId(nubankItem(), 'test-item-nubank'));
    bank.addItem(withItemId(mercadoPagoItem(), 'test-item-mercado-pago'));
    const classifier = new FakeTransactionClassifier();
    classifier.answerWith((transaction, categories) =>
      transaction.displayName === 'iFood'
        ? {
            categoryId: idNamed(categories, 'Restaurantes'),
            alternativeCategoryIds: [],
            confidence: 0.95,
          }
        : {
            categoryId: idNamed(categories, 'Outros'),
            alternativeCategoryIds: [idNamed(categories, 'Transporte')],
            confidence: 0.4,
          },
    );
    app = await createTestApp(container.getConnectionUri(), (builder) =>
      builder
        .overrideProvider(BANK_DATA_SOURCE)
        .useValue(bank)
        .overrideProvider(TRANSACTION_CLASSIFIER)
        .useValue(classifier),
    );
  });

  afterAll(async () => {
    await app?.close();
    await container?.stop();
  });

  const api = () => request(app.getHttpServer());

  async function categoryId(name: string): Promise<string> {
    const response = await api().get('/api/categories');
    const category = (response.body as CategoryResponse[]).find((each) => each.name === name);
    if (!category) {
      throw new Error(`No category named ${name}`);
    }
    return category.id;
  }

  async function decemberTransaction(displayName: string): Promise<TransactionResponse> {
    const response = await api().get('/api/transactions').query({ month: '2026-12' });
    const transaction = (response.body.transactions as TransactionResponse[]).find(
      (each) => each.displayName === displayName,
    );
    if (!transaction) {
      throw new Error(`No transaction named ${displayName}`);
    }
    return transaction;
  }

  it('classifies the new purchases in the background after a sync', async () => {
    const response = await api().post('/api/sync');
    expect(response.status).toBe(200);

    await app.get(BackgroundClassificationTrigger).whenIdle();

    expect(await decemberTransaction('iFood')).toMatchObject({
      classificationStatus: 'auto',
      category: { name: 'Restaurantes' },
      suggestedCategories: [],
    });
    expect(await decemberTransaction('Posto Shell')).toMatchObject({
      classificationStatus: 'needs_review',
      category: { name: 'Outros' },
      suggestedCategories: [{ name: 'Outros' }, { name: 'Transporte' }],
    });
  });

  it('categorizes a purchase and learns its merchant', async () => {
    const shell = await decemberTransaction('Posto Shell');
    const transport = await categoryId('Transporte');

    const response = await api()
      .post(`/api/transactions/${shell.id}/category`)
      .send({ categoryId: transport, rememberMerchant: true });

    expect(response.status).toBe(204);
    expect(await decemberTransaction('Posto Shell')).toMatchObject({
      classificationStatus: 'manual',
      category: { name: 'Transporte' },
    });
    const learned = await api().get('/api/classification/learned-merchants');
    expect(learned.body).toEqual([{ categoryId: transport, count: 1 }]);
  });

  it('refuses a category that does not exist', async () => {
    const shell = await decemberTransaction('Posto Shell');

    const response = await api()
      .post(`/api/transactions/${shell.id}/category`)
      .send({ categoryId: UNKNOWN_ID, rememberMerchant: false });

    expect(response.status).toBe(422);
    expect(response.body.error).toBe('InactiveCategoryError');
  });

  it('answers 404 for an unknown purchase', async () => {
    const response = await api()
      .post(`/api/transactions/${UNKNOWN_ID}/category`)
      .send({ categoryId: await categoryId('Transporte'), rememberMerchant: false });

    expect(response.status).toBe(404);
  });

  it.each([
    [{ rememberMerchant: false }],
    [{ categoryId: 'mercado', rememberMerchant: false }],
    [{ categoryId: UNKNOWN_ID }],
  ])('rejects the body %j', async (body) => {
    const shell = await decemberTransaction('Posto Shell');

    const response = await api().post(`/api/transactions/${shell.id}/category`).send(body);

    expect(response.status).toBe(400);
  });

  it('runs the classification on demand', async () => {
    const response = await api().post('/api/classification/run');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ classified: 0, needsReview: 0, failed: 0 });
  });
});
