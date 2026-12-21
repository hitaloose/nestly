import { PaymentCandidateFilter } from '@nestly/shared';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Matches, Min } from 'class-validator';
import {
  CALENDAR_DATE_MESSAGE,
  CALENDAR_DATE_PATTERN,
} from '../../../../shared/presentation/calendar-date-pattern';

export class ListPaymentCandidatesQueryDto {
  @Matches(CALENDAR_DATE_PATTERN, { message: `from ${CALENDAR_DATE_MESSAGE}` })
  from: string;

  @Matches(CALENDAR_DATE_PATTERN, { message: `to ${CALENDAR_DATE_MESSAGE}` })
  to: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minCents?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxCents?: number;
}

export function toPaymentCandidateFilter(
  query: ListPaymentCandidatesQueryDto,
): PaymentCandidateFilter {
  return {
    from: query.from,
    to: query.to,
    minCents: query.minCents ?? null,
    maxCents: query.maxCents ?? null,
  };
}
