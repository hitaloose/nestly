import { Inject, Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { BillingCycle } from '../domain/billing-cycle';
import { ProjectedInstallment } from '../domain/installment-plan';
import { BILLING_CYCLE_READER, BillingCycleReader } from './ports/billing-cycle.repository';
import {
  INSTALLMENT_PLAN_READER,
  InstallmentPlanReader,
} from './ports/installment-plan.repository';

export interface CardForecast {
  cyclesByAccountId: Map<string, BillingCycle>;
  projectedByAccountId: Map<string, ProjectedInstallment[]>;
}

/** The card cycles and the installments still to come in a month. */
@Injectable()
export class CardForecastCollector {
  constructor(
    @Inject(INSTALLMENT_PLAN_READER) private readonly planReader: InstallmentPlanReader,
    @Inject(BILLING_CYCLE_READER) private readonly cycleReader: BillingCycleReader,
  ) {}

  async forMonth(month: YearMonth): Promise<CardForecast> {
    const plans = await this.planReader.findAll();
    const projectedByAccountId = new Map<string, ProjectedInstallment[]>();
    for (const plan of plans) {
      const projected = plan.projectedInstallmentIn(month);
      if (projected) {
        const ofAccount = projectedByAccountId.get(plan.accountId) ?? [];
        projectedByAccountId.set(plan.accountId, [...ofAccount, projected]);
      }
    }
    return { cyclesByAccountId: await this.cycleReader.findAll(), projectedByAccountId };
  }
}
