import { YearMonth } from '@nestly/shared';
import {
  BillAssignmentReader,
  BillAssignmentWriter,
} from '../application/ports/bill-assignment.repository';
import {
  BillingCycleReader,
  BillingCycleWriter,
} from '../application/ports/billing-cycle.repository';
import { CardBillReader, CardBillWriter } from '../application/ports/card-bill.repository';
import {
  InstallmentPlanReader,
  InstallmentPlanWriter,
} from '../application/ports/installment-plan.repository';
import { BillAssignment } from '../domain/bill-assignment';
import { BillingCycle, BillingCycleProps } from '../domain/billing-cycle';
import { CardBill, CardBillProps } from '../domain/card-bill';
import { InstallmentPlan, InstallmentPlanProps } from '../domain/installment-plan';

export class InMemoryBillingCycleRepository implements BillingCycleReader, BillingCycleWriter {
  private readonly snapshots = new Map<string, BillingCycleProps>();

  async findAll(): Promise<Map<string, BillingCycle>> {
    return new Map(
      [...this.snapshots].map(([accountId, props]) => [accountId, BillingCycle.restore(props)]),
    );
  }

  async save(accountId: string, cycle: BillingCycle): Promise<void> {
    this.snapshots.set(accountId, cycle.toProps());
  }
}

export class InMemoryCardBillRepository implements CardBillReader, CardBillWriter {
  private readonly snapshots = new Map<string, CardBillProps>();

  async findByAccountId(accountId: string): Promise<CardBill[]> {
    return this.restoreWhere((snapshot) => snapshot.accountId === accountId);
  }

  async findByMonth(month: YearMonth): Promise<CardBill[]> {
    return this.restoreWhere((snapshot) => snapshot.month.equals(month));
  }

  async saveMany(bills: readonly CardBill[]): Promise<void> {
    for (const bill of bills) {
      this.snapshots.set(bill.id, bill.toProps());
    }
  }

  private restoreWhere(matches: (snapshot: CardBillProps) => boolean): CardBill[] {
    return [...this.snapshots.values()].filter(matches).map((props) => CardBill.restore(props));
  }
}

export class InMemoryBillAssignmentRepository
  implements BillAssignmentReader, BillAssignmentWriter
{
  private readonly billIdsByTransactionId = new Map<string, string>();

  async findByBillIds(cardBillIds: readonly string[]): Promise<BillAssignment[]> {
    return [...this.billIdsByTransactionId]
      .filter(([, cardBillId]) => cardBillIds.includes(cardBillId))
      .map(([transactionId, cardBillId]) => ({ transactionId, cardBillId }));
  }

  async assignMany(assignments: readonly BillAssignment[]): Promise<void> {
    for (const { transactionId, cardBillId } of assignments) {
      this.billIdsByTransactionId.set(transactionId, cardBillId);
    }
  }
}

export class InMemoryInstallmentPlanRepository
  implements InstallmentPlanReader, InstallmentPlanWriter
{
  private readonly snapshots = new Map<string, InstallmentPlanProps>();

  async findAll(): Promise<InstallmentPlan[]> {
    return [...this.snapshots.values()].map((props) => InstallmentPlan.restore(props));
  }

  async findByAccountId(accountId: string): Promise<InstallmentPlan[]> {
    return [...this.snapshots.values()]
      .filter((props) => props.accountId === accountId)
      .map((props) => InstallmentPlan.restore(props));
  }

  async saveMany(plans: readonly InstallmentPlan[]): Promise<void> {
    for (const plan of plans) {
      this.snapshots.set(plan.id, plan.toProps());
    }
  }
}
