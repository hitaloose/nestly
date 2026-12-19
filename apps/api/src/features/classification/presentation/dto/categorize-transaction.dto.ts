import { CategorizeTransactionRequest } from '@nestly/shared';
import { IsBoolean, IsUUID } from 'class-validator';

export class CategorizeTransactionDto implements CategorizeTransactionRequest {
  @IsUUID()
  categoryId: string;

  @IsBoolean()
  rememberMerchant: boolean;
}
