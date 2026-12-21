import { YearMonth } from '@nestly/shared';
import { Money } from '../../../../shared/domain/money';
import { MonthlyEntry } from '../../domain/monthly-entry';
import { MonthlyEntryOrmEntity } from './monthly-entry.orm-entity';

export function toMonthlyEntry(entity: MonthlyEntryOrmEntity): MonthlyEntry {
  return MonthlyEntry.restore({
    id: entity.id,
    recurringExpenseId: entity.recurringExpenseId,
    month: YearMonth.parse(entity.month),
    expected: Money.fromCents(entity.expectedCents),
    actual: entity.actualCents === null ? null : Money.fromCents(entity.actualCents),
    paidByTransactionId: entity.paidByTransactionId,
    autoLinkBlocked: entity.autoLinkBlocked,
  });
}

export function toMonthlyEntryOrmEntity(entry: MonthlyEntry): MonthlyEntryOrmEntity {
  const entity = new MonthlyEntryOrmEntity();
  entity.id = entry.id;
  entity.recurringExpenseId = entry.recurringExpenseId;
  entity.month = entry.month.toString();
  entity.expectedCents = entry.expected.cents;
  entity.actualCents = entry.actual?.cents ?? null;
  entity.status = entry.status;
  entity.paidByTransactionId = entry.paidByTransactionId;
  entity.autoLinkBlocked = entry.autoLinkBlocked;
  return entity;
}
