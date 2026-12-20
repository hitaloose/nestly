import { IsUUID } from 'class-validator';

export class LinkEntryPaymentDto {
  @IsUUID()
  transactionId: string;
}
