import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { Repository } from 'typeorm';
import { SyncRunReader } from '../../application/ports/sync-run.reader';
import { SyncRunWriter } from '../../application/ports/sync-run.writer';
import { SyncRun } from '../../domain/sync-run';
import { SyncRunTransactionOrmEntity } from './sync-run-transaction.orm-entity';
import { SyncRunOrmEntity } from './sync-run.orm-entity';

@Injectable()
export class TypeormSyncRunRepository implements SyncRunReader, SyncRunWriter {
  constructor(
    @InjectRepository(SyncRunOrmEntity)
    private readonly repository: Repository<SyncRunOrmEntity>,
  ) {}

  async findLatest(): Promise<SyncRun | null> {
    const [entity] = await this.repository.find({
      relations: { createdTransactions: true },
      order: { finishedAt: 'DESC' },
      take: 1,
    });
    return entity ? toSyncRun(entity) : null;
  }

  async save({ startedAt, finishedAt, createdTransactionIds, updated }: SyncRun): Promise<void> {
    const syncRunId = randomUUID();
    await this.repository.manager.transaction(async (manager) => {
      await manager.insert(SyncRunOrmEntity, { id: syncRunId, startedAt, finishedAt, updated });
      if (createdTransactionIds.length > 0) {
        await manager.insert(
          SyncRunTransactionOrmEntity,
          createdTransactionIds.map((transactionId) => ({ syncRunId, transactionId })),
        );
      }
    });
  }
}

function toSyncRun(entity: SyncRunOrmEntity): SyncRun {
  return {
    startedAt: entity.startedAt,
    finishedAt: entity.finishedAt,
    createdTransactionIds: (entity.createdTransactions ?? []).map(
      ({ transactionId }) => transactionId,
    ),
    updated: entity.updated,
  };
}
