import {
  RecurringCardResponse,
  RecurringExpenseResponse,
  RecurringSettlementResponse,
  RecurringValueVersionResponse,
} from '@nestly/shared';
import { RecurringExpenseOverview } from '../application/recurring-overview-builder';
import { MonthlyEntry } from '../domain/monthly-entry';
import { RecurringValueVersion } from '../domain/recurring-value-version';
import { toRecurringCategoryResponse } from './recurring-category.presenter';

export function toRecurringExpenseResponse(
  overview: RecurringExpenseOverview,
): RecurringExpenseResponse {
  const { expense } = overview;
  return {
    id: expense.id,
    name: expense.name.value,
    kind: expense.kind,
    category: toRecurringCategoryResponse(overview.category),
    dueDay: expense.dueDay.value,
    startMonth: expense.startMonth.toString(),
    endMonth: expense.endMonth?.toString() ?? null,
    currentAmountCents: overview.currentAmount.cents,
    card: toCardResponse(overview),
    valueVersions: toValueVersionResponses(expense.valueVersions),
    recentSettlements: overview.recentSettlements.flatMap(toSettlementResponse),
  };
}

function toCardResponse({ card, expense }: RecurringExpenseOverview): RecurringCardResponse | null {
  return (
    card && {
      accountId: card.id,
      institution: card.institution,
      name: card.name,
      merchantName: expense.cardCharge?.merchantName ?? null,
    }
  );
}

// A version lasts until the month before the next one starts.
function toValueVersionResponses(
  versions: readonly RecurringValueVersion[],
): RecurringValueVersionResponse[] {
  return versions.map((version, index) => ({
    effectiveFrom: version.effectiveFrom.toString(),
    effectiveUntil: versions[index + 1]?.effectiveFrom.previous().toString() ?? null,
    amountCents: version.amount.cents,
  }));
}

function toSettlementResponse(entry: MonthlyEntry): RecurringSettlementResponse[] {
  return entry.actual ? [{ month: entry.month.toString(), actualCents: entry.actual.cents }] : [];
}
