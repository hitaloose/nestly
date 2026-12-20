import { Inject, Injectable } from '@nestjs/common';
import { BillingCycle } from '../domain/billing-cycle';
import { CardBillPlacer, PurchaseWithBilling } from './card-bill-placer';
import { InstallmentRecorder } from './installment-recorder';
import { CARD_PURCHASE_READER, CardPurchaseReader } from './ports/card-purchase.reader';
import { CardBillingInput } from './record-card-billing.command';

export interface CardToRecord {
  accountId: string;
  cycle: BillingCycle | null;
  input: CardBillingInput;
}

/** Records the bills, purchases and installments of one card. */
@Injectable()
export class CardBillingRecorder {
  constructor(
    @Inject(CARD_PURCHASE_READER) private readonly purchaseReader: CardPurchaseReader,
    private readonly billPlacer: CardBillPlacer,
    private readonly installmentRecorder: InstallmentRecorder,
  ) {}

  async record({ accountId, cycle, input }: CardToRecord): Promise<void> {
    const purchases = await this.findPurchases(accountId, input);
    const placed = await this.billPlacer.place({ accountId, cycle, bills: input.bills, purchases });
    await this.installmentRecorder.record(accountId, placed);
  }

  private async findPurchases(
    accountId: string,
    input: CardBillingInput,
  ): Promise<PurchaseWithBilling[]> {
    const billingByPluggyId = new Map(
      input.purchases.map((billing) => [billing.pluggyTransactionId, billing]),
    );
    const purchases = await this.purchaseReader.findByPluggyIds([...billingByPluggyId.keys()]);
    return purchases.flatMap((purchase) => {
      const billing = billingByPluggyId.get(purchase.pluggyTransactionId);
      return billing && purchase.accountId === accountId ? [{ purchase, billing }] : [];
    });
  }
}
