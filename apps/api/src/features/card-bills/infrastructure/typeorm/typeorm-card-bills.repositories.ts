import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { YearMonth } from '@nestly/shared';
import { DataSource, In, Repository } from 'typeorm';
import {
  BillAssignmentReader,
  BillAssignmentWriter,
} from '../../application/ports/bill-assignment.repository';
import {
  BillingCycleReader,
  BillingCycleWriter,
} from '../../application/ports/billing-cycle.repository';
import { CardBillReader, CardBillWriter } from '../../application/ports/card-bill.repository';
import {
  InstallmentPlanReader,
  InstallmentPlanWriter,
} from '../../application/ports/installment-plan.repository';
import { BillAssignment } from '../../domain/bill-assignment';
import { BillingCycle } from '../../domain/billing-cycle';
import { CardBill } from '../../domain/card-bill';
import { InstallmentPlan } from '../../domain/installment-plan';
import { BillAssignmentOrmEntity } from './bill-assignment.orm-entity';
import { BillingCycleOrmEntity } from './billing-cycle.orm-entity';
import { CardBillOrmEntity } from './card-bill.orm-entity';
import {
  toBillingCycle,
  toBillingCycleOrmEntity,
  toCardBill,
  toCardBillOrmEntity,
  toInstallmentOrmEntities,
  toInstallmentPlan,
  toInstallmentPlanOrmEntity,
} from './card-bills.mappers';
import { InstallmentPlanTransactionOrmEntity } from './installment-plan-transaction.orm-entity';
import { InstallmentPlanOrmEntity } from './installment-plan.orm-entity';

const PLAN_INSTALLMENTS = { installments: true } as const;

@Injectable()
export class TypeormBillingCycleRepository implements BillingCycleReader, BillingCycleWriter {
  constructor(
    @InjectRepository(BillingCycleOrmEntity)
    private readonly repository: Repository<BillingCycleOrmEntity>,
  ) {}

  async findAll(): Promise<Map<string, BillingCycle>> {
    const entities = await this.repository.find();
    return new Map(entities.map((entity) => [entity.accountId, toBillingCycle(entity)]));
  }

  async save(accountId: string, cycle: BillingCycle): Promise<void> {
    await this.repository.save(toBillingCycleOrmEntity(accountId, cycle));
  }
}

@Injectable()
export class TypeormCardBillRepository implements CardBillReader, CardBillWriter {
  constructor(
    @InjectRepository(CardBillOrmEntity)
    private readonly repository: Repository<CardBillOrmEntity>,
  ) {}

  async findByAccountId(accountId: string): Promise<CardBill[]> {
    return (await this.repository.findBy({ accountId })).map(toCardBill);
  }

  async findByMonth(month: YearMonth): Promise<CardBill[]> {
    return (await this.repository.findBy({ month: month.toString() })).map(toCardBill);
  }

  async saveMany(bills: readonly CardBill[]): Promise<void> {
    await this.repository.save(bills.map(toCardBillOrmEntity));
  }
}

@Injectable()
export class TypeormBillAssignmentRepository implements BillAssignmentReader, BillAssignmentWriter {
  constructor(
    @InjectRepository(BillAssignmentOrmEntity)
    private readonly repository: Repository<BillAssignmentOrmEntity>,
  ) {}

  async findByBillIds(cardBillIds: readonly string[]): Promise<BillAssignment[]> {
    if (cardBillIds.length === 0) {
      return [];
    }
    const entities = await this.repository.findBy({ cardBillId: In([...cardBillIds]) });
    return entities.map(({ transactionId, cardBillId }) => ({ transactionId, cardBillId }));
  }

  async assignMany(assignments: readonly BillAssignment[]): Promise<void> {
    if (assignments.length === 0) {
      return;
    }
    await this.repository.upsert([...assignments], ['transactionId']);
  }
}

@Injectable()
export class TypeormInstallmentPlanRepository
  implements InstallmentPlanReader, InstallmentPlanWriter
{
  constructor(
    @InjectRepository(InstallmentPlanOrmEntity)
    private readonly repository: Repository<InstallmentPlanOrmEntity>,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(): Promise<InstallmentPlan[]> {
    return (await this.repository.find({ relations: PLAN_INSTALLMENTS })).map(toInstallmentPlan);
  }

  async findByAccountId(accountId: string): Promise<InstallmentPlan[]> {
    const entities = await this.repository.find({
      where: { accountId },
      relations: PLAN_INSTALLMENTS,
    });
    return entities.map(toInstallmentPlan);
  }

  // The links are replaced all at once, so an installment can move between plans saved together.
  async saveMany(plans: readonly InstallmentPlan[]): Promise<void> {
    if (plans.length === 0) {
      return;
    }
    await this.dataSource.transaction(async (manager) => {
      await manager.save(plans.map(toInstallmentPlanOrmEntity));
      await manager.delete(InstallmentPlanTransactionOrmEntity, {
        installmentPlanId: In(plans.map((plan) => plan.id)),
      });
      await manager.save(plans.flatMap(toInstallmentOrmEntities));
    });
  }
}
