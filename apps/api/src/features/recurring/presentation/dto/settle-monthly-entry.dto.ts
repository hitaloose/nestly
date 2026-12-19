import { IsInt, IsOptional } from 'class-validator';

export class SettleMonthlyEntryDto {
  @IsOptional()
  @IsInt()
  actualCents?: number;
}
