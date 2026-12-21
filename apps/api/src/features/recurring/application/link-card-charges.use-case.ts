import { Inject, Injectable } from '@nestjs/common';
import { matchCardCharges } from '../domain/match-card-charges';
import { payEntryWithPurchase } from '../domain/pay-entry-with-purchase';
import { ChargeableEntriesCollector } from './chargeable-entries-collector';
import { MONTHLY_ENTRY_WRITER, MonthlyEntryWriter } from './ports/monthly-entry.writer';
import { UnlinkedPurchasesFinder } from './unlinked-purchases-finder';

/** Pays the recent bills charged to a card with the purchases that charged them. */
@Injectable()
export class LinkCardChargesUseCase {
  constructor(
    private readonly chargeables: ChargeableEntriesCollector,
    private readonly unlinkedPurchases: UnlinkedPurchasesFinder,
    @Inject(MONTHLY_ENTRY_WRITER) private readonly writer: MonthlyEntryWriter,
  ) {}

  async execute(): Promise<void> {
    const chargeables = await this.chargeables.collect();
    if (chargeables.length === 0) {
      return;
    }
    const months = chargeables.map(({ entry }) => entry.month);
    const purchases = await this.unlinkedPurchases.findAround(months);
    for (const { entry, expense, purchase } of matchCardCharges(chargeables, purchases)) {
      payEntryWithPurchase(entry, expense, purchase);
      await this.writer.save(entry);
    }
  }
}
