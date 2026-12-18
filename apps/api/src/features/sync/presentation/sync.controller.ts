import { Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ConnectionResponse, SyncResultResponse } from '@nestly/shared';
import { ListConnectionsUseCase } from '../application/list-connections.use-case';
import { SyncConnectionsUseCase } from '../application/sync-connections.use-case';
import { toConnectionResponse, toSyncResultResponse } from './sync.presenter';

@Controller('sync')
export class SyncController {
  constructor(
    private readonly syncConnections: SyncConnectionsUseCase,
    private readonly listConnections: ListConnectionsUseCase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async sync(): Promise<SyncResultResponse> {
    return toSyncResultResponse(await this.syncConnections.execute());
  }

  @Get('connections')
  async connections(): Promise<ConnectionResponse[]> {
    const connections = await this.listConnections.execute();
    return connections.map(toConnectionResponse);
  }
}
