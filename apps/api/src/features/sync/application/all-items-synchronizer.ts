import { Inject, Injectable } from '@nestjs/common';
import { ConnectionRecorder } from './connection-recorder';
import { ItemSynchronizer, ItemSyncResult } from './item-synchronizer';
import { SYNC_CONFIG, SyncConfig } from './ports/sync-config';

export interface SyncResult {
  created: number;
  updated: number;
  syncedAt: Date;
}

/** Syncs every configured Pluggy item in turn and records each connection. */
@Injectable()
export class AllItemsSynchronizer {
  constructor(
    @Inject(SYNC_CONFIG) private readonly config: SyncConfig,
    private readonly itemSynchronizer: ItemSynchronizer,
    private readonly connectionRecorder: ConnectionRecorder,
  ) {}

  async syncAll(): Promise<SyncResult> {
    const results: ItemSyncResult[] = [];
    for (const configured of this.config.items) {
      const result = await this.itemSynchronizer.sync(configured);
      await this.recordConnection(result);
      results.push(result);
    }
    return summarize(results);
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
