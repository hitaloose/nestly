import { Injectable } from '@nestjs/common';
import { ListCategoriesUseCase } from '../../categories/application/list-categories.use-case';
import { SaveTransactionClassificationsUseCase } from '../../transactions/application/save-transaction-classifications.use-case';
import { InactiveCategoryError } from '../domain/classification-errors';
import { MerchantTeacher } from './merchant-teacher';

export interface CategorizeTransactionCommand {
  transactionId: string;
  categoryId: string;
  rememberMerchant: boolean;
}

@Injectable()
export class CategorizeTransactionUseCase {
  constructor(
    private readonly listCategories: ListCategoriesUseCase,
    private readonly saveClassifications: SaveTransactionClassificationsUseCase,
    private readonly merchantTeacher: MerchantTeacher,
  ) {}

  async execute(command: CategorizeTransactionCommand): Promise<void> {
    const { transactionId, categoryId, rememberMerchant } = command;
    await this.ensureCategoryIsActive(categoryId);
    // Saved as manual first, so teaching the merchant afterwards never overrides this choice.
    await this.saveClassifications.execute([{ transactionId, kind: 'manual', categoryId }]);
    if (rememberMerchant) {
      await this.merchantTeacher.teach(transactionId, categoryId);
    }
  }

  private async ensureCategoryIsActive(categoryId: string): Promise<void> {
    const categories = await this.listCategories.execute();
    const isActive = categories.some(
      (category) => category.id === categoryId && !category.isArchived,
    );
    if (!isActive) {
      throw new InactiveCategoryError(categoryId);
    }
  }
}
