import { Body, Controller, Get, Put } from '@nestjs/common';
import { SyncScheduleResponse } from '@nestly/shared';
import { GetSyncScheduleUseCase } from '../application/get-sync-schedule.use-case';
import { UpdateSyncScheduleUseCase } from '../application/update-sync-schedule.use-case';
import { UpdateSyncScheduleDto } from './dto/update-sync-schedule.dto';
import { toSyncScheduleResponse } from './sync.presenter';

@Controller('sync/schedule')
export class SyncScheduleController {
  constructor(
    private readonly getSyncSchedule: GetSyncScheduleUseCase,
    private readonly updateSyncSchedule: UpdateSyncScheduleUseCase,
  ) {}

  @Get()
  async get(): Promise<SyncScheduleResponse> {
    return toSyncScheduleResponse(await this.getSyncSchedule.execute());
  }

  @Put()
  async update(@Body() body: UpdateSyncScheduleDto): Promise<SyncScheduleResponse> {
    return toSyncScheduleResponse(await this.updateSyncSchedule.execute(body.time));
  }
}
