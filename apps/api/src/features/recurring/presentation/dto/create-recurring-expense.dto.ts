import { RecurringKind } from '@nestly/shared';
import { IsIn, IsInt, IsOptional, IsString, IsUUID, Matches } from 'class-validator';
import {
  YEAR_MONTH_MESSAGE,
  YEAR_MONTH_PATTERN,
} from '../../../../shared/presentation/year-month-pattern';

const RECURRING_KINDS: readonly RecurringKind[] = ['fixed', 'estimated'];

export class CreateRecurringExpenseDto {
  @IsString()
  name: string;

  @IsIn(RECURRING_KINDS)
  kind: RecurringKind;

  @IsUUID()
  categoryId: string;

  @IsInt()
  dueDay: number;

  @Matches(YEAR_MONTH_PATTERN, { message: `startMonth ${YEAR_MONTH_MESSAGE}` })
  startMonth: string;

  @IsOptional()
  @Matches(YEAR_MONTH_PATTERN, { message: `endMonth ${YEAR_MONTH_MESSAGE}` })
  endMonth?: string | null;

  @IsInt()
  amountCents: number;

  @IsOptional()
  @IsUUID()
  cardAccountId?: string | null;

  @IsOptional()
  @IsUUID()
  chargeTransactionId?: string | null;
}
