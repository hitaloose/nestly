import {
  YearMonth,
  type AdjustRecurringValueRequest,
  type BillPaymentResponse,
  type CardChargeRequest,
  type CardResponse,
  type CategoryResponse,
  type CreateRecurringExpenseRequest,
  type MonthlyEntryListResponse,
  type MonthlyEntryResponse,
  type PaymentCandidateResponse,
  type RecurringExpenseResponse,
  type SettleMonthlyEntryRequest,
  type UpdateRecurringExpenseRequest,
} from '@nestly/shared';
import type { StubHandler, StubRequest, StubResponse } from '../../../test/stub-fetch';

const CATEGORIES_PATH = '/api/categories';
const RECURRING_PATH = '/api/recurring';
const CARDS_PATH = '/api/cards';
const CARD_CHARGES_PATH = /^\/api\/recurring\/card-charges\?cardAccountId=(.+)$/;
const RECURRING_ITEM_PATH = /^\/api\/recurring\/([^/]+)(?:\/(value-versions|end))?$/;
const BILL_PAYMENTS_PATH = /^\/api\/bill-payments\?month=(\d{4}-\d{2})$/;
const MONTH_PATH = /^\/api\/monthly-entries\?month=(\d{4}-\d{2})$/;
const ENTRY_ACTION_PATH =
  /^\/api\/monthly-entries\/([^/]+)\/(settle|reopen|payment|payment-candidates)(?:\?(.+))?$/;
const CURRENT_MONTH = '2026-12';

interface MonthEntry {
  month: string;
  entry: MonthlyEntryResponse;
}

export interface RecordedCall {
  method: string;
  path: string;
  body: unknown;
}

// Mirrors the recurring endpoints the screens use; the current month is December 2026.
export class FakeRecurringApi {
  readonly calls: RecordedCall[] = [];
  /** Answers GET /api/bill-payments, keyed by the month of the purchases. */
  billPayments: Record<string, BillPaymentResponse[]> = {};
  cards: CardResponse[] = [];
  /** The recent purchases of each card, by card id. */
  cardCharges: Record<string, PaymentCandidateResponse[]> = {};
  /** Expenses that got a bill paid after the screen loaded them, by id. */
  readonly paidMeanwhile = new Set<string>();
  private readonly expenses: RecurringExpenseResponse[];
  private readonly entries: MonthEntry[];
  private nextId = 1;
  /** The purchases each entry may be paid with, by entry id. */
  paymentCandidates: Record<string, PaymentCandidateResponse[]> = {};

  constructor(
    expenses: RecurringExpenseResponse[] = [],
    entriesByMonth: Record<string, MonthlyEntryResponse[]> = {},
    private readonly categories: CategoryResponse[] = [],
  ) {
    this.expenses = expenses.map((expense) => structuredClone(expense));
    this.entries = Object.entries(entriesByMonth).flatMap(([month, entries]) =>
      entries.map((entry) => ({ month, entry: structuredClone(entry) })),
    );
  }

  readonly handle: StubHandler = (request) => {
    if (request.method !== 'GET') {
      this.calls.push({ method: request.method, path: request.path, body: request.body });
    }
    if (request.path === CATEGORIES_PATH) {
      return { status: 200, body: this.categories };
    }
    if (request.path === CARDS_PATH) {
      return { status: 200, body: this.cards };
    }
    const [, chargesCardId] = CARD_CHARGES_PATH.exec(request.path) ?? [];
    if (chargesCardId) {
      return { status: 200, body: this.cardCharges[chargesCardId] ?? [] };
    }
    if (request.path === RECURRING_PATH) {
      return request.method === 'POST' ? this.create(request) : this.listExpenses();
    }
    const [, paymentsMonth] = BILL_PAYMENTS_PATH.exec(request.path) ?? [];
    if (paymentsMonth) {
      return { status: 200, body: this.billPayments[paymentsMonth] ?? [] };
    }
    return this.handleRecurringItem(request) ?? this.handleEntries(request) ?? notFound();
  };

  private listExpenses(): StubResponse {
    const sorted = [...this.expenses].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    return { status: 200, body: sorted };
  }

  private create(request: StubRequest): StubResponse {
    const input = request.body as CreateRecurringExpenseRequest;
    const category = this.categories.find((candidate) => candidate.id === input.categoryId);
    const id = `new-${this.nextId++}`;
    this.expenses.push({
      id,
      name: input.name,
      kind: input.kind,
      category: { id: input.categoryId, name: category?.name ?? '', color: category?.color ?? '' },
      dueDay: input.dueDay,
      startMonth: input.startMonth,
      endMonth: input.endMonth ?? null,
      currentAmountCents: input.amountCents,
      card: this.cardOf(input),
      valueVersions: [
        { effectiveFrom: input.startMonth, effectiveUntil: null, amountCents: input.amountCents },
      ],
      recentSettlements: [],
    });
    return { status: 201, body: { id } };
  }

  private cardOf({ cardAccountId, chargeTransactionId }: CardChargeRequest) {
    const card = this.cards.find(({ id }) => id === cardAccountId);
    const charge = this.cardCharges[cardAccountId ?? '']?.find(
      ({ transactionId }) => transactionId === chargeTransactionId,
    );
    return card
      ? {
          accountId: card.id,
          institution: card.institution,
          name: card.name,
          merchantName: charge?.displayName ?? null,
        }
      : null;
  }

  private handleRecurringItem(request: StubRequest): StubResponse | null {
    const [, id, action] = RECURRING_ITEM_PATH.exec(request.path) ?? [];
    if (!id) {
      return null;
    }
    const expense = this.expenses.find((candidate) => candidate.id === id);
    if (!expense) {
      return notFound();
    }
    if (request.method === 'DELETE') {
      return this.delete(expense);
    }
    if (action === 'value-versions') {
      return adjust(expense, request.body as AdjustRecurringValueRequest);
    }
    if (action === 'end') {
      expense.endMonth = CURRENT_MONTH;
      return noContent();
    }
    const { cardAccountId, chargeTransactionId, ...changes } =
      request.body as UpdateRecurringExpenseRequest;
    Object.assign(expense, changes);
    if (cardAccountId !== undefined || chargeTransactionId) {
      expense.card = this.cardOf({
        cardAccountId: cardAccountId === undefined ? expense.card?.accountId : cardAccountId,
        chargeTransactionId,
      });
    }
    return noContent();
  }

  private delete(expense: RecurringExpenseResponse): StubResponse {
    if (this.paidMeanwhile.has(expense.id)) {
      return {
        status: 409,
        body: { error: 'RecurringExpenseHasSettledEntriesError', message: 'already paid' },
      };
    }
    this.expenses.splice(this.expenses.indexOf(expense), 1);
    return noContent();
  }

  private handleEntries(request: StubRequest): StubResponse | null {
    const [, month] = MONTH_PATH.exec(request.path) ?? [];
    if (month) {
      return { status: 200, body: this.listMonth(month) };
    }
    const [, id, action, query] = ENTRY_ACTION_PATH.exec(request.path) ?? [];
    const entry = this.entries.find((candidate) => id && candidate.entry.id === id)?.entry;
    if (!entry) {
      return null;
    }
    if (action === 'payment-candidates') {
      const candidates = this.paymentCandidates[entry.id ?? ''] ?? [];
      return { status: 200, body: candidates.filter(acceptedBy(new URLSearchParams(query))) };
    }
    if (action === 'payment') {
      return request.method === 'DELETE' ? unlinkPayment(entry) : this.linkPayment(entry, request);
    }
    return action === 'reopen'
      ? reopen(entry)
      : settle(entry, request.body as SettleMonthlyEntryRequest);
  }

  private linkPayment(entry: MonthlyEntryResponse, request: StubRequest): StubResponse {
    const { transactionId } = request.body as { transactionId: string };
    const purchase = (this.paymentCandidates[entry.id ?? ''] ?? []).find(
      (candidate) => candidate.transactionId === transactionId,
    );
    if (!purchase) {
      return notFound();
    }
    entry.payment = purchase;
    entry.status = 'settled';
    entry.awaitingCharge = false;
    entry.actualCents =
      entry.kind === 'fixed' && !entry.card ? entry.expectedCents : purchase.amountCents;
    return noContent();
  }

  private listMonth(month: string): MonthlyEntryListResponse {
    const entries = this.entries
      .filter((candidate) => candidate.month === month)
      .map((candidate) => candidate.entry);
    return {
      month,
      totalCents: entries.reduce(
        (total, entry) => total + (entry.actualCents ?? entry.expectedCents),
        0,
      ),
      openCount: entries.filter(
        (entry) => !entry.projected && !entry.awaitingCharge && entry.status === 'open',
      ).length,
      entries,
    };
  }
}

function adjust(
  expense: RecurringExpenseResponse,
  input: AdjustRecurringValueRequest,
): StubResponse {
  if (!YearMonth.parse(input.effectiveFrom).isAfter(YearMonth.parse(CURRENT_MONTH))) {
    return {
      status: 422,
      body: { error: 'InvalidAdjustmentMonthError', message: 'invalid month' },
    };
  }
  const latest = expense.valueVersions.at(-1);
  if (latest) {
    latest.effectiveUntil = YearMonth.parse(input.effectiveFrom).previous().toString();
  }
  expense.valueVersions.push({ ...input, effectiveUntil: null });
  return noContent();
}

function settle(entry: MonthlyEntryResponse, input: SettleMonthlyEntryRequest): StubResponse {
  if (entry.kind === 'estimated' && input.actualCents === undefined) {
    return { status: 422, body: { error: 'MissingActualAmountError', message: 'missing' } };
  }
  entry.awaitingCharge = false;
  entry.actualCents = input.actualCents ?? entry.expectedCents;
  entry.status = 'settled';
  return noContent();
}

function reopen(entry: MonthlyEntryResponse): StubResponse {
  entry.actualCents = null;
  entry.status = 'open';
  entry.payment = null;
  return noContent();
}

function unlinkPayment(entry: MonthlyEntryResponse): StubResponse {
  entry.payment = null;
  return noContent();
}

function noContent(): StubResponse {
  return { status: 204 };
}

function notFound(): StubResponse {
  return { status: 404, body: { error: 'NotFound', message: 'not found' } };
}

function acceptedBy(filter: URLSearchParams): (purchase: PaymentCandidateResponse) => boolean {
  const from = filter.get('from') ?? '';
  const to = filter.get('to') ?? '';
  const minCents = Number(filter.get('minCents') ?? -Infinity);
  const maxCents = Number(filter.get('maxCents') ?? Infinity);
  return ({ occurredOn, amountCents }) =>
    occurredOn >= from && occurredOn <= to && amountCents >= minCents && amountCents <= maxCents;
}
