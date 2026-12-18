import { IsString } from 'class-validator';

export class UpdateSyncScheduleDto {
  @IsString()
  time: string;
}
