import { Money } from '../../../../shared/domain/money';
import { CalendarDate } from '../../../../shared/domain/calendar-date';
import { Installment } from '../../domain/installment';
import { Transaction } from '../../domain/transaction';
import { TransactionOrmEntity } from './transaction.orm-entity';

export function toTransaction(entity: TransactionOrmEntity): Transaction {
  return Transaction.restore({
    id: entity.id,
    pluggyTransactionId: entity.pluggyTransactionId,
    facts: {
      accountId: entity.accountId,
      description: entity.description,
      merchantName: entity.merchantName,
      amount: Money.fromCents(entity.amountCents),
      occurredOn: CalendarDate.parse(entity.occurredOn),
      installment: toInstallment(entity),
      pluggyStatus: entity.pluggyStatus,
      details: entity.bankDetails,
    },
    categoryId: entity.categoryId,
    classificationStatus: entity.classificationStatus,
    suggestedCategoryIds: entity.suggestedCategoryIds,
    spending: entity.spending,
  });
}

export function toTransactionOrmEntity(transaction: Transaction): TransactionOrmEntity {
  const { facts } = transaction;
  const entity = new TransactionOrmEntity();
  entity.id = transaction.id;
  entity.pluggyTransactionId = transaction.pluggyTransactionId;
  entity.accountId = facts.accountId;
  entity.description = facts.description;
  entity.merchantName = facts.merchantName;
  entity.merchantKey = transaction.merchantKey;
  entity.amountCents = facts.amount.cents;
  entity.occurredOn = facts.occurredOn.value;
  entity.installmentNumber = facts.installment?.number ?? null;
  entity.totalInstallments = facts.installment?.total ?? null;
  entity.installmentPurchasedOn = facts.installment?.purchasedOn?.value ?? null;
  entity.pluggyStatus = facts.pluggyStatus;
  entity.bankDetails = facts.details;
  entity.categoryId = transaction.categoryId;
  entity.classificationStatus = transaction.classificationStatus;
  entity.suggestedCategoryIds = [...transaction.suggestedCategoryIds];
  entity.spending = transaction.spending;
  return entity;
}

function toInstallment(entity: TransactionOrmEntity): Installment | null {
  if (entity.installmentNumber === null || entity.totalInstallments === null) {
    return null;
  }
  const purchasedOn = entity.installmentPurchasedOn
    ? CalendarDate.parse(entity.installmentPurchasedOn)
    : null;
  return Installment.create(entity.installmentNumber, entity.totalInstallments, purchasedOn);
}
