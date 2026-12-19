import { RecurringKind, YearMonth } from '@nestly/shared';
import { Money } from '../../../shared/domain/money';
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
}

export function aRecurringExpense(overrides: ExpenseOverrides = {}): RecurringExpense {
  return RecurringExpense.create({
    id: overrides.id ?? RENT_ID,
    name: RecurringName.create(overrides.name ?? 'Aluguel'),
    kind: overrides.kind ?? 'fixed',
    categoryId: overrides.categoryId ?? HOME_CATEGORY_ID,
    dueDay: DueDay.create(overrides.dueDay ?? 5),
    startMonth: YearMonth.parse(overrides.startMonth ?? '2026-03'),
    endMonth: overrides.endMonth ? YearMonth.parse(overrides.endMonth) : null,
    amount: Money.fromCents(overrides.amountCents ?? 180000),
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
}

export function aMonthlyEntry(overrides: EntryOverrides = {}): MonthlyEntry {
  return MonthlyEntry.restore({
    id: overrides.id ?? '7c3b2e5a-9d4f-4a01-8c8d-3e4f5a6b7c83',
    recurringExpenseId: overrides.recurringExpenseId ?? RENT_ID,
    month: YearMonth.parse(overrides.month ?? '2026-12'),
    expected: Money.fromCents(overrides.expectedCents ?? 180000),
    actual: overrides.actualCents == null ? null : Money.fromCents(overrides.actualCents),
    paidByTransactionId: overrides.paidByTransactionId ?? null,
  });
}
