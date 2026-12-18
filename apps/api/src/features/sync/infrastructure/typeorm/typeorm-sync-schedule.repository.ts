import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SyncScheduleReader } from '../../application/ports/sync-schedule.reader';
import { SyncScheduleWriter } from '../../application/ports/sync-schedule.writer';
import { DailySchedule } from '../../domain/daily-schedule';
import { SyncScheduleOrmEntity } from './sync-schedule.orm-entity';

const SINGLE_ROW_ID = 1;

@Injectable()
export class TypeormSyncScheduleRepository implements SyncScheduleReader, SyncScheduleWriter {
  constructor(
    @InjectRepository(SyncScheduleOrmEntity)
    private readonly repository: Repository<SyncScheduleOrmEntity>,
  ) {}

  async find(): Promise<DailySchedule | null> {
    const entity = await this.repository.findOneBy({ id: SINGLE_ROW_ID });
    return entity ? DailySchedule.create(entity.time) : null;
  }

  async save(schedule: DailySchedule): Promise<void> {
    await this.repository.save({ id: SINGLE_ROW_ID, time: schedule.time });
  }
}
