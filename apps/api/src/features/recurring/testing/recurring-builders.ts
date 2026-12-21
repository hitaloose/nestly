import { RecurringKind, YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
import { CardCharge } from '../domain/card-charge';
import { DueDay } from '../domain/due-day';
import { MonthlyEntry } from '../domain/monthly-entry';
import { RecurringExpense } from '../domain/recurring-expense';
import { RecurringName } from '../domain/recurring-name';

export const HOME_CATEGORY_ID = '0b7e3a52-1f43-4d5e-9a0c-6f1b2c3d4e51';
export const RENT_ID = '5a1f0c3e-7b2d-4e8f-9a6b-1c2d3e4f5a61';
export const ENERGY_ID = '6b2a1d4f-8c3e-4f90-8b7c-2d3e4f5a6b72';

export interface ExpenseOverrides {
  id?: string;
  name?: string;
  kind?: RecurringKind;
  categoryId?: string;
  dueDay?: number;
  startMonth?: string;
  endMonth?: string | null;
  amountCents?: number;
  cardCharge?: CardCharge;
}

export function aRecurringExpense(overrides: ExpenseOverrides = {}): RecurringExpense {
  const expense = RecurringExpense.create({
    id: overrides.id ?? RENT_ID,
    name: RecurringName.create(overrides.name ?? 'Aluguel'),
    kind: overrides.kind ?? 'fixed',
    categoryId: overrides.categoryId ?? HOME_CATEGORY_ID,
    dueDay: DueDay.create(overrides.dueDay ?? 5),
    startMonth: YearMonth.parse(overrides.startMonth ?? '2026-03'),
    endMonth: overrides.endMonth ? YearMonth.parse(overrides.endMonth) : null,
    amount: Money.fromCents(overrides.amountCents ?? 180000),
  });
  if (overrides.cardCharge) {
    putOnCard(expense, overrides.cardCharge);
  }
  return expense;
}

function putOnCard(expense: RecurringExpense, { accountId, merchantName }: CardCharge): void {
  expense.chargeToCard(accountId);
  if (merchantName !== null) {
    expense.learnChargeMerchant(merchantName);
  }
}

export const NETFLIX_ID = '9e5d4a7c-1f60-4b23-ae0f-506b7c8d9ea5';
export const NUBANK_CARD_ID = '4fbc7e96-5d87-4192-9e4a-0d5f6a7b8c95';

/** A R$ 44,90 subscription charged to the Nubank card every 10th. */
export function aCardSubscription(overrides: ExpenseOverrides = {}): RecurringExpense {
  return aRecurringExpense({
    id: NETFLIX_ID,
    name: 'Netflix',
    dueDay: 10,
    startMonth: '2026-12',
    amountCents: 4490,
    cardCharge: { accountId: NUBANK_CARD_ID, merchantName: 'NETFLIX.COM' },
    ...overrides,
  });
}

export function anEstimatedExpense(overrides: ExpenseOverrides = {}): RecurringExpense {
  return aRecurringExpense({
    id: ENERGY_ID,
    name: 'Energia',
    kind: 'estimated',
    dueDay: 20,
    startMonth: '2026-01',
    amountCents: 23000,
    ...overrides,
  });
}

export interface EntryOverrides {
  id?: string;
  recurringExpenseId?: string;
  month?: string;
  expectedCents?: number;
  actualCents?: number | null;
  paidByTransactionId?: string | null;
  autoLinkBlocked?: boolean;
}

export function aMonthlyEntry(overrides: EntryOverrides = {}): MonthlyEntry {
  return MonthlyEntry.restore({
    id: overrides.id ?? '7c3b2e5a-9d4f-4a01-8c8d-3e4f5a6b7c83',
    recurringExpenseId: overrides.recurringExpenseId ?? RENT_ID,
    month: YearMonth.parse(overrides.month ?? '2026-12'),
    expected: Money.fromCents(overrides.expectedCents ?? 180000),
    actual: overrides.actualCents == null ? null : Money.fromCents(overrides.actualCents),
    paidByTransactionId: overrides.paidByTransactionId ?? null,
    autoLinkBlocked: overrides.autoLinkBlocked ?? false,
  });
}
