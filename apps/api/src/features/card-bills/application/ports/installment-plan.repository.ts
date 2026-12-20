import { InstallmentPlan } from '../../domain/installment-plan';

export const INSTALLMENT_PLAN_READER = Symbol('InstallmentPlanReader');
export const INSTALLMENT_PLAN_WRITER = Symbol('InstallmentPlanWriter');

export interface InstallmentPlanReader {
  findAll(): Promise<InstallmentPlan[]>;
  findByAccountId(accountId: string): Promise<InstallmentPlan[]>;
}

export interface InstallmentPlanWriter {
  saveMany(plans: readonly InstallmentPlan[]): Promise<void>;
}
