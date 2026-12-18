import { Matches } from 'class-validator';

const YEAR_MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export class ListTransactionsQueryDto {
  @Matches(YEAR_MONTH_PATTERN, { message: 'month must be a YYYY-MM value' })
  month: string;
}
