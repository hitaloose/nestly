import { BillingCycle } from '../../domain/billing-cycle';

export const BILLING_CYCLE_READER = Symbol('BillingCycleReader');
export const BILLING_CYCLE_WRITER = Symbol('BillingCycleWriter');

export interface BillingCycleReader {
  /** The known cycles, by account id. */
  findAll(): Promise<Map<string, BillingCycle>>;
}

export interface BillingCycleWriter {
  save(accountId: string, cycle: BillingCycle): Promise<void>;
}
