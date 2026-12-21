import { Inject, Injectable } from '@nestjs/common';
import { SyncAlreadyRunningError } from '../domain/sync-errors';
import { AllItemsSynchronizer, SyncResult } from './all-items-synchronizer';
import { CARD_CHARGE_LINKER, CardChargeLinker } from './ports/card-charge-linker';
import { SYNC_COMPLETED_LISTENER, SyncCompletedListener } from './ports/sync-completed-listener';

@Injectable()
export class SyncConnectionsUseCase {
  // The cron and the manual button share this instance, so one flag serializes them.
  private isRunning = false;

  constructor(
    private readonly allItemsSynchronizer: AllItemsSynchronizer,
    @Inject(CARD_CHARGE_LINKER) private readonly chargeLinker: CardChargeLinker,
    @Inject(SYNC_COMPLETED_LISTENER) private readonly listener: SyncCompletedListener,
  ) {}

  async execute(): Promise<SyncResult> {
    if (this.isRunning) {
      throw new SyncAlreadyRunningError();
    }
    this.isRunning = true;
    try {
      const result = await this.allItemsSynchronizer.syncAll();
      await this.chargeLinker.linkCharges();
      this.listener.onSyncCompleted();
      return result;
    } finally {
      this.isRunning = false;
    }
  }
}
