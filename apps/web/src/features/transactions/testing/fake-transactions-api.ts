import type {
  CategorizeTransactionRequest,
  TransactionCategoryResponse,
  TransactionListResponse,
  TransactionResponse,
} from '@nestly/shared';
import type { StubHandler, StubRequest, StubResponse } from '../../../test/stub-fetch';

const LIST_PATH = /^\/api\/transactions\?month=(\d{4}-\d{2})$/;
const CATEGORY_PATH = /^\/api\/transactions\/([^/]+)\/category$/;
const SPENDING_PATH = /^\/api\/transactions\/([^/]+)\/(ignore|unignore)$/;

export interface CategorizeCall extends CategorizeTransactionRequest {
  transactionId: string;
}

// Mirrors GET /api/transactions and POST /api/transactions/:id/category, merchant rules included,
// plus /ignore and /unignore.
export class FakeTransactionsApi {
  readonly categorizeCalls: CategorizeCall[] = [];
  readonly spendingCalls: string[] = [];
  private failCategorizing = false;

  constructor(
    private readonly transactions: TransactionResponse[],
    private readonly categories: TransactionCategoryResponse[] = [],
  ) {}

  failNextCategorize(): void {
    this.failCategorizing = true;
  }

  readonly handle: StubHandler = (request) => {
    const [, month] = LIST_PATH.exec(request.path) ?? [];
    if (request.method === 'GET' && month) {
      return { status: 200, body: this.listMonth(month) };
    }
    const [, spendingId, action] = SPENDING_PATH.exec(request.path) ?? [];
    if (request.method === 'POST' && spendingId && action) {
      return this.changeSpending(spendingId, action);
    }
    const [, transactionId] = CATEGORY_PATH.exec(request.path) ?? [];
    if (request.method === 'POST' && transactionId) {
      return this.categorize(transactionId, request);
    }
    return { status: 404, body: { error: 'NotFound', message: request.path } };
  };

  private listMonth(month: string): TransactionListResponse {
    const transactions = this.transactions
      .filter((transaction) => transaction.occurredOn.startsWith(month))
      .sort((a, b) => b.occurredOn.localeCompare(a.occurredOn));
    return {
      month,
      totalCents: transactions
        .filter((transaction) => !transaction.ignored)
        .reduce((total, transaction) => total + transaction.amountCents, 0),
      count: transactions.length,
      transactions,
    };
  }

  private changeSpending(transactionId: string, action: string): StubResponse {
    this.spendingCalls.push(`${action} ${transactionId}`);
    const transaction = this.transactions.find((each) => each.id === transactionId);
    if (!transaction) {
      return { status: 404, body: { error: 'TransactionNotFoundError', message: 'not found' } };
    }
    transaction.ignored = action === 'ignore';
    return { status: 204 };
  }

  private categorize(transactionId: string, request: StubRequest): StubResponse {
    const body = request.body as CategorizeTransactionRequest;
    this.categorizeCalls.push({ transactionId, ...body });
    if (this.failCategorizing) {
      this.failCategorizing = false;
      return { status: 500, body: { error: 'Error', message: 'boom' } };
    }
    const transaction = this.transactions.find((each) => each.id === transactionId);
    const category = this.categories.find((each) => each.id === body.categoryId);
    if (!transaction || !category) {
      return { status: 404, body: { error: 'TransactionNotFoundError', message: 'not found' } };
    }
    Object.assign(transaction, {
      category,
      classificationStatus: 'manual',
      suggestedCategories: [],
    });
    if (body.rememberMerchant) {
      this.applyToMerchant(transaction.displayName, category);
    }
    return { status: 204 };
  }

  private applyToMerchant(displayName: string, category: TransactionCategoryResponse): void {
    const sameMerchant = this.transactions.filter(
      (each) =>
        each.displayName.toLowerCase() === displayName.toLowerCase() &&
        each.classificationStatus !== 'manual',
    );
    for (const each of sameMerchant) {
      Object.assign(each, { category, classificationStatus: 'auto', suggestedCategories: [] });
    }
  }
}
