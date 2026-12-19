import { Injectable } from '@nestjs/common';
import { GetActiveCategoryUseCase } from '../../categories/application/get-active-category.use-case';
import { SaveTransactionClassificationsUseCase } from '../../transactions/application/save-transaction-classifications.use-case';
import { MerchantTeacher } from './merchant-teacher';

export interface CategorizeTransactionCommand {
  transactionId: string;
  categoryId: string;
  rememberMerchant: boolean;
}

@Injectable()
export class CategorizeTransactionUseCase {
  constructor(
    private readonly getActiveCategory: GetActiveCategoryUseCase,
    private readonly saveClassifications: SaveTransactionClassificationsUseCase,
    private readonly merchantTeacher: MerchantTeacher,
  ) {}

  async execute(command: CategorizeTransactionCommand): Promise<void> {
    const { transactionId, categoryId, rememberMerchant } = command;
    await this.getActiveCategory.execute(categoryId);
    // Saved as manual first, so teaching the merchant afterwards never overrides this choice.
    await this.saveClassifications.execute([{ transactionId, kind: 'manual', categoryId }]);
    if (rememberMerchant) {
      await this.merchantTeacher.teach(transactionId, categoryId);
    }
  }
}
