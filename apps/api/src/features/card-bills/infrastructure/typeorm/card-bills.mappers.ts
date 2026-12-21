import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../../shared/domain/calendar-date';
import { Money } from '../../../../shared/domain/money';
import { BillingCycle } from '../../domain/billing-cycle';
import { CardBill } from '../../domain/card-bill';
import { InstallmentPlan } from '../../domain/installment-plan';
import { BillingCycleOrmEntity } from './billing-cycle.orm-entity';
import { CardBillOrmEntity } from './card-bill.orm-entity';
import { InstallmentPlanTransactionOrmEntity } from './installment-plan-transaction.orm-entity';
import { InstallmentPlanOrmEntity } from './installment-plan.orm-entity';

export function toBillingCycle(entity: BillingCycleOrmEntity): BillingCycle {
  return BillingCycle.restore({
    closingDay: entity.closingDay,
    dueDay: entity.dueDay,
    monthsFromClosingToDue: entity.monthsFromClosingToDue,
  });
}

export function toBillingCycleOrmEntity(
  accountId: string,
  cycle: BillingCycle,
): BillingCycleOrmEntity {
  const entity = new BillingCycleOrmEntity();
  entity.accountId = accountId;
  Object.assign(entity, cycle.toProps());
  return entity;
}

export function toCardBill(entity: CardBillOrmEntity): CardBill {
  return CardBill.restore({
    id: entity.id,
    accountId: entity.accountId,
    month: YearMonth.parse(entity.month),
    closingDate: toCalendarDate(entity.closingDate),
    dueDate: toCalendarDate(entity.dueDate),
    pluggyBillId: entity.pluggyBillId,
    total: toMoney(entity.totalCents),
    paid: toMoney(entity.paidCents),
  });
}

export function toCardBillOrmEntity(bill: CardBill): CardBillOrmEntity {
  const props = bill.toProps();
  const entity = new CardBillOrmEntity();
  entity.id = props.id;
  entity.accountId = props.accountId;
  entity.month = props.month.toString();
  entity.closingDate = props.closingDate?.value ?? null;
  entity.dueDate = props.dueDate?.value ?? null;
  entity.pluggyBillId = props.pluggyBillId;
  entity.totalCents = props.total?.cents ?? null;
  entity.paidCents = props.paid?.cents ?? null;
  return entity;
}

export function toInstallmentPlan(entity: InstallmentPlanOrmEntity): InstallmentPlan {
  return InstallmentPlan.restore({
    id: entity.id,
    accountId: entity.accountId,
    merchantKey: entity.merchantKey,
    displayName: entity.displayName,
    totalInstallments: entity.totalInstallments,
    amount: Money.fromCents(entity.amountCents),
    firstMonth: YearMonth.parse(entity.firstMonth),
    purchasedOn: toCalendarDate(entity.purchasedOn),
    transactionIdsByNumber: new Map(
      (entity.installments ?? []).map((installment) => [
        installment.installmentNumber,
        installment.transactionId,
      ]),
    ),
  });
}

export function toInstallmentPlanOrmEntity(plan: InstallmentPlan): InstallmentPlanOrmEntity {
  const props = plan.toProps();
  const entity = new InstallmentPlanOrmEntity();
  entity.id = props.id;
  entity.accountId = props.accountId;
  entity.merchantKey = props.merchantKey;
  entity.displayName = props.displayName;
  entity.totalInstallments = props.totalInstallments;
  entity.amountCents = props.amount.cents;
  entity.firstMonth = props.firstMonth.toString();
  entity.purchasedOn = props.purchasedOn?.value ?? null;
  return entity;
}

export function toInstallmentOrmEntities(
  plan: InstallmentPlan,
): InstallmentPlanTransactionOrmEntity[] {
  return [...plan.toProps().transactionIdsByNumber].map(([installmentNumber, transactionId]) => {
    const entity = new InstallmentPlanTransactionOrmEntity();
    entity.transactionId = transactionId;
    entity.installmentPlanId = plan.id;
    entity.installmentNumber = installmentNumber;
    return entity;
  });
}

function toCalendarDate(value: string | null): CalendarDate | null {
  return value === null ? null : CalendarDate.parse(value);
}

function toMoney(cents: number | null): Money | null {
  return cents === null ? null : Money.fromCents(cents);
}
