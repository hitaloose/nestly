import { IsInt, Min, ValidateIf } from 'class-validator';

export class SetCategoryLimitDto {
  // null removes the limit; a missing value is still refused.
  @ValidateIf((body: SetCategoryLimitDto) => body.amountCents !== null)
  @IsInt()
  @Min(0)
  amountCents: number | null;
}
