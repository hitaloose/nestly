import { Injectable } from '@nestjs/common';
import { ListConnectionsUseCase } from '../../../sync/application/list-connections.use-case';
import { ConnectionsNeedingAttentionReader } from '../../application/ports/connections-needing-attention.reader';
import { ConnectionNeedingAttention } from '../../domain/daily-report';

/** Reads the connections through the use case the sync history exports, as Ajustes lists them. */
@Injectable()
export class SyncHistoryConnectionsReader implements ConnectionsNeedingAttentionReader {
  constructor(private readonly listConnections: ListConnectionsUseCase) {}

  async read(): Promise<ConnectionNeedingAttention[]> {
    const connections = await this.listConnections.execute();
    return connections.flatMap(({ institution, status }) =>
      status === 'active' ? [] : [{ institution, status }],
    );
  }
}
