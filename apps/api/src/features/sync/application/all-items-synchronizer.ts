import { Inject, Injectable } from '@nestjs/common';
import { BillPaymentMatcher } from '../domain/bill-payment-matcher';
import { ConnectionRecorder } from './connection-recorder';
import { billPaymentsOf, FetchedItem, ItemSynchronizer, ItemSyncResult } from './item-synchronizer';
import { SYNC_CONFIG, SyncConfig } from './ports/sync-config';

export interface SyncResult {
  created: number;
  updated: number;
  syncedAt: Date;
}

/**
 * Syncs every configured Pluggy item and records each connection. All items are fetched before
 * any is imported, since a debit in one bank may pay the card bill of another.
 */
@Injectable()
export class AllItemsSynchronizer {
  constructor(
    @Inject(SYNC_CONFIG) private readonly config: SyncConfig,
    private readonly itemSynchronizer: ItemSynchronizer,
    private readonly connectionRecorder: ConnectionRecorder,
  ) {}

  async syncAll(): Promise<SyncResult> {
    const fetchedItems = await this.fetchAll();
    const billPayments = new BillPaymentMatcher(fetchedItems.flatMap(billPaymentsOf));
    const results: ItemSyncResult[] = [];
    for (const fetched of fetchedItems) {
      const result = await this.itemSynchronizer.import(fetched, billPayments);
      await this.recordConnection(result);
      results.push(result);
    }
    return summarize(results);
  }

  private async fetchAll(): Promise<FetchedItem[]> {
    const fetchedItems: FetchedItem[] = [];
    for (const configured of this.config.items) {
      fetchedItems.push(await this.itemSynchronizer.fetch(configured));
    }
    return fetchedItems;
  }

  private async recordConnection({ item, syncedAt }: ItemSyncResult): Promise<void> {
    await this.connectionRecorder.record(item.itemId, {
      institution: item.institution,
      status: item.status,
      consentExpiresAt: item.consentExpiresAt,
      syncedAt,
    });
  }
}

function summarize(results: readonly ItemSyncResult[]): SyncResult {
  return {
    created: results.reduce((total, result) => total + result.created, 0),
    updated: results.reduce((total, result) => total + result.updated, 0),
    syncedAt: results.reduce(
      (latest, result) => (result.syncedAt > latest ? result.syncedAt : latest),
      new Date(0),
    ),
  };
}
