import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { BilledInstallment } from '../domain/installment-plan';
import { placeInstallments } from '../domain/place-installments';
import { PlacedPurchase } from './card-bill-placer';
import {
  INSTALLMENT_PLAN_READER,
  INSTALLMENT_PLAN_WRITER,
  InstallmentPlanReader,
  InstallmentPlanWriter,
} from './ports/installment-plan.repository';

/** Groups the installments placed in bills into the plans of their purchases. */
@Injectable()
export class InstallmentRecorder {
  constructor(
    @Inject(INSTALLMENT_PLAN_READER) private readonly reader: InstallmentPlanReader,
    @Inject(INSTALLMENT_PLAN_WRITER) private readonly writer: InstallmentPlanWriter,
  ) {}

  async record(accountId: string, placed: readonly PlacedPurchase[]): Promise<void> {
    const installments = placed.flatMap(toBilledInstallment);
    if (installments.length === 0) {
      return;
    }
    const plans = await this.reader.findByAccountId(accountId);
    await this.writer.saveMany(placeInstallments(plans, installments, randomUUID));
  }
}

function toBilledInstallment({ purchase, bill }: PlacedPurchase): BilledInstallment[] {
  if (!purchase.installment) {
    return [];
  }
  return [
    {
      transactionId: purchase.id,
      accountId: purchase.accountId,
      merchantKey: purchase.merchantKey,
      displayName: purchase.displayName,
      number: purchase.installment.number,
      total: purchase.installment.total,
      amount: purchase.amount,
      billMonth: bill.month,
      purchasedOn: purchase.installment.purchasedOn,
    },
  ];
}
