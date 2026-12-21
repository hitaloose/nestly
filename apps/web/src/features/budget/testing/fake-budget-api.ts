import type {
  CategoryLimitResponse,
  CategorySpendingResponse,
  MonthBudgetResponse,
} from '@nestly/shared';
import type { StubHandler, StubRequest, StubResponse } from '../../../test/stub-fetch';

const BUDGET_PATH = /^\/api\/budget\?month=(\d{4}-\d{2})$/;
const SPENDING_PATH = /^\/api\/budget\/(categories\/[^/?]+|uncategorized)\?month=(\d{4}-\d{2})$/;
const LIMITS_PATH = '/api/budget/limits';
const LIMIT_ITEM_PATH = /^\/api\/budget\/limits\/([^/]+)$/;

export interface RecordedCall {
  method: string;
  path: string;
  body: unknown;
}

// Mirrors the budget endpoints the screens use.
export class FakeBudgetApi {
  readonly calls: RecordedCall[] = [];
  /** By path and month, such as 'categories/market 2026-12' or 'uncategorized 2026-12'. */
  spendings: Record<string, CategorySpendingResponse> = {};
  private limits: CategoryLimitResponse[];

  constructor(
    private readonly budgetsByMonth: Record<string, MonthBudgetResponse> = {},
    limits: CategoryLimitResponse[] = [],
  ) {
    this.limits = [...limits];
  }

  readonly handle: StubHandler = (request) => this.handleRequest(request) ?? notFound();

  handleRequest(request: StubRequest): StubResponse | null {
    const budgetMatch = BUDGET_PATH.exec(request.path);
    if (budgetMatch) {
      return this.budgetOf(budgetMatch[1]!);
    }
    const [, scope, month] = SPENDING_PATH.exec(request.path) ?? [];
    if (scope && month) {
      const spending = this.spendings[`${scope} ${month}`];
      return spending ? { status: 200, body: spending } : notFound();
    }
    if (request.path === LIMITS_PATH) {
      return { status: 200, body: this.limits };
    }
    const limitMatch = LIMIT_ITEM_PATH.exec(request.path);
    if (limitMatch && request.method === 'PUT') {
      return this.setLimit(limitMatch[1]!, request);
    }
    return null;
  }

  private budgetOf(month: string): StubResponse {
    const budget = this.budgetsByMonth[month] ?? emptyBudget(month);
    return { status: 200, body: budget };
  }

  private setLimit(categoryId: string, request: StubRequest): StubResponse {
    this.calls.push({ method: request.method, path: request.path, body: request.body });
    const { amountCents } = request.body as { amountCents: number | null };
    this.limits = this.limits.filter((limit) => limit.categoryId !== categoryId);
    if (amountCents !== null) {
      this.limits.push({ categoryId, amountCents });
    }
    return { status: 204 };
  }
}

function emptyBudget(month: string): MonthBudgetResponse {
  return {
    month,
    plannedCents: 0,
    spentCents: 0,
    freeCents: 0,
    limited: [],
    unlimited: [],
    uncategorizedCents: 0,
  };
}

function notFound(): StubResponse {
  return { status: 404, body: { error: 'NotFound', message: 'Not found' } };
}
