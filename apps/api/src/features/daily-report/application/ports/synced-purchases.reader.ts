import { CreatedPurchase } from '../../domain/daily-report';

export const SYNCED_PURCHASES_READER = Symbol('SyncedPurchasesReader');

export interface LastSyncPurchases {
  /** null before the first sync. */
  syncedAt: Date | null;
  purchases: CreatedPurchase[];
}

export interface SyncedPurchasesReader {
  /** The purchases the last successful sync created. */
  lastSync(): Promise<LastSyncPurchases>;
}
