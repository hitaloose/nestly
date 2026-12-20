import { IsInt, Matches } from 'class-validator';
import {
  YEAR_MONTH_MESSAGE,
  YEAR_MONTH_PATTERN,
} from '../../../../shared/presentation/year-month-pattern';

export class AdjustRecurringValueDto {
  @IsInt()
  amountCents: number;

  @Matches(YEAR_MONTH_PATTERN, { message: `effectiveFrom ${YEAR_MONTH_MESSAGE}` })
  effectiveFrom: string;
}
