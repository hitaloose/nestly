import { Injectable } from '@nestjs/common';
import { ListReclassifiableByMerchantUseCase } from '../../transactions/application/list-reclassifiable-by-merchant.use-case';
import { SaveTransactionClassificationsUseCase } from '../../transactions/application/save-transaction-classifications.use-case';

/** Applies a newly taught category to the merchant's transactions the user did not categorize. */
@Injectable()
export class MerchantReclassifier {
  constructor(
    private readonly listReclassifiable: ListReclassifiableByMerchantUseCase,
    private readonly saveClassifications: SaveTransactionClassificationsUseCase,
  ) {}

  async reclassify(merchantKey: string, categoryId: string): Promise<void> {
    const transactions = await this.listReclassifiable.execute(merchantKey);
    await this.saveClassifications.execute(
      transactions.map((transaction) => ({
        transactionId: transaction.id,
        kind: 'auto' as const,
        categoryId,
      })),
    );
  }
}
