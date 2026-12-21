import { IsUUID } from 'class-validator';

export class ListCardChargesQueryDto {
  @IsUUID()
  cardAccountId: string;
}
