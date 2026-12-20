import { Matches } from 'class-validator';
import {
  YEAR_MONTH_MESSAGE,
  YEAR_MONTH_PATTERN,
} from '../../../../shared/presentation/year-month-pattern';

export class ListMonthlyEntriesQueryDto {
  @Matches(YEAR_MONTH_PATTERN, { message: `month ${YEAR_MONTH_MESSAGE}` })
  month: string;
}
