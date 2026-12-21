import { IsInt, IsOptional, IsString, IsUUID } from 'class-validator';

export class UpdateRecurringExpenseDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsInt()
  dueDay?: number;

  @IsOptional()
  @IsUUID()
  cardAccountId?: string | null;

  @IsOptional()
  @IsUUID()
  chargeTransactionId?: string | null;
}
