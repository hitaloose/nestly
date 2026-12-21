import { Inject, Injectable } from '@nestjs/common';
import { SyncRun } from '../domain/sync-run';
import { SYNC_RUN_READER, SyncRunReader } from './ports/sync-run.reader';

@Injectable()
export class GetLastSyncRunUseCase {
  constructor(@Inject(SYNC_RUN_READER) private readonly reader: SyncRunReader) {}

  execute(): Promise<SyncRun | null> {
    return this.reader.findLatest();
  }
}
