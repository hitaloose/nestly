import { YearMonth } from '@nestly/shared';
import { Money } from '../../../../shared/domain/money';
import { DueDay } from '../../domain/due-day';
import { RecurringExpense, ValueVersions } from '../../domain/recurring-expense';
import { RecurringName } from '../../domain/recurring-name';
import { RecurringValueVersion } from '../../domain/recurring-value-version';
import { RecurringExpenseOrmEntity } from './recurring-expense.orm-entity';
import { RecurringValueVersionOrmEntity } from './recurring-value-version.orm-entity';

export function toRecurringExpense(entity: RecurringExpenseOrmEntity): RecurringExpense {
  return RecurringExpense.restore({
    id: entity.id,
    name: RecurringName.create(entity.name),
    kind: entity.kind,
    categoryId: entity.categoryId,
    dueDay: DueDay.create(entity.dueDay),
    startMonth: YearMonth.parse(entity.startMonth),
    endMonth: entity.endMonth ? YearMonth.parse(entity.endMonth) : null,
    valueVersions: toValueVersions(entity),
  });
}

export function toRecurringExpenseOrmEntity(expense: RecurringExpense): RecurringExpenseOrmEntity {
  const entity = new RecurringExpenseOrmEntity();
  entity.id = expense.id;
  entity.name = expense.name.value;
  entity.kind = expense.kind;
  entity.categoryId = expense.categoryId;
  entity.dueDay = expense.dueDay.value;
  entity.startMonth = expense.startMonth.toString();
  entity.endMonth = expense.endMonth?.toString() ?? null;
  return entity;
}

export function toValueVersionOrmEntities(
  expense: RecurringExpense,
): RecurringValueVersionOrmEntity[] {
  return expense.valueVersions.map((version) => {
    const entity = new RecurringValueVersionOrmEntity();
    entity.recurringExpenseId = expense.id;
    entity.effectiveFrom = version.effectiveFrom.toString();
    entity.amountCents = version.amount.cents;
    return entity;
  });
}

function toValueVersions(entity: RecurringExpenseOrmEntity): ValueVersions {
  const [first, ...rest] = [...(entity.valueVersions ?? [])]
    .sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom))
    .map(toValueVersion);
  if (!first) {
    throw new Error(`Recurring expense ${entity.id} has no value version`);
  }
  return [first, ...rest];
}

function toValueVersion(entity: RecurringValueVersionOrmEntity): RecurringValueVersion {
  return {
    amount: Money.fromCents(entity.amountCents),
    effectiveFrom: YearMonth.parse(entity.effectiveFrom),
  };
}
