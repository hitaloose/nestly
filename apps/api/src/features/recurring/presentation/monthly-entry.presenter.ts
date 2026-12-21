import { MonthlyEntryListResponse, MonthlyEntryResponse } from '@nestly/shared';
import { toPaymentCandidateResponse } from './payment-candidate.presenter';
import { MonthBills, MonthlyBill } from '../application/list-monthly-entries.use-case';
import { toRecurringCardResponse } from './recurring-card.presenter';
import { toRecurringCategoryResponse } from './recurring-category.presenter';

export function toMonthlyEntryListResponse(month: MonthBills): MonthlyEntryListResponse {
  return {
    month: month.month.toString(),
    totalCents: month.total.cents,
    openCount: month.openCount,
    entries: month.bills.map(toMonthlyEntryResponse),
  };
}

export function toMonthlyEntryResponse(bill: MonthlyBill): MonthlyEntryResponse {
  const { entry, expense } = bill;
  return {
    // A projected entry is not stored, so its id would point at nothing.
    id: bill.projected ? null : entry.id,
    recurringExpenseId: expense.id,
    name: expense.name.value,
    kind: expense.kind,
    category: toRecurringCategoryResponse(bill.category),
    dueDate: bill.dueDate,
    expectedCents: entry.expected.cents,
    actualCents: entry.actual?.cents ?? null,
    status: entry.status,
    projected: bill.projected,
    card: toRecurringCardResponse(bill.card, expense),
    awaitingCharge: bill.awaitingCharge,
    payment: bill.payment && toPaymentCandidateResponse(bill.payment),
  };
}
