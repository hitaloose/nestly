import { Matches } from 'class-validator';
import {
  YEAR_MONTH_MESSAGE,
  YEAR_MONTH_PATTERN,
} from '../../../../shared/presentation/year-month-pattern';

export class ListCardBillsQueryDto {
  @Matches(YEAR_MONTH_PATTERN, { message: `month ${YEAR_MONTH_MESSAGE}` })
  month: string;
}
