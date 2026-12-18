import type { TransactionListResponse, TransactionResponse } from '@nestly/shared';
import type { StubHandler } from '../../../test/stub-fetch';

const LIST_PATH = /^\/api\/transactions\?month=(\d{4}-\d{2})$/;

// Mirrors GET /api/transactions: one month, newest first, with the total.
export class FakeTransactionsApi {
  constructor(private readonly transactions: TransactionResponse[]) {}

  readonly handle: StubHandler = (request) => {
    const [, month] = LIST_PATH.exec(request.path) ?? [];
    if (request.method !== 'GET' || !month) {
      return { status: 404, body: { error: 'NotFound', message: request.path } };
    }
    return { status: 200, body: this.listMonth(month) };
  };

  private listMonth(month: string): TransactionListResponse {
    const transactions = this.transactions
      .filter((transaction) => transaction.occurredOn.startsWith(month))
      .sort((a, b) => b.occurredOn.localeCompare(a.occurredOn));
    return {
      month,
      totalCents: transactions.reduce((total, transaction) => total + transaction.amountCents, 0),
      count: transactions.length,
      transactions,
    };
  }
}
