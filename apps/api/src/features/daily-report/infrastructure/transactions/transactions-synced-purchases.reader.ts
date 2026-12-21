import { Injectable } from '@nestjs/common';
import { ListCategoriesUseCase } from '../../../categories/application/list-categories.use-case';
import { GetLastSyncRunUseCase } from '../../../sync/application/get-last-sync-run.use-case';
import { TransactionWithAccount } from '../../../transactions/application/accounts-of-transactions';
import { ListTransactionsByIdsUseCase } from '../../../transactions/application/list-transactions-by-ids.use-case';
import {
  LastSyncPurchases,
  SyncedPurchasesReader,
} from '../../application/ports/synced-purchases.reader';
import { CreatedPurchase } from '../../domain/daily-report';

/** Reads the last sync and its purchases through the use cases sync, transactions and categories export. */
@Injectable()
export class TransactionsSyncedPurchasesReader implements SyncedPurchasesReader {
  constructor(
    private readonly getLastSyncRun: GetLastSyncRunUseCase,
    private readonly listTransactionsByIds: ListTransactionsByIdsUseCase,
    private readonly listCategories: ListCategoriesUseCase,
  ) {}

  async lastSync(): Promise<LastSyncPurchases> {
    const run = await this.getLastSyncRun.execute();
    if (!run) {
      return { syncedAt: null, purchases: [] };
    }
    const [created, categoryNames] = await Promise.all([
      this.listTransactionsByIds.execute(run.createdTransactionIds),
      this.findCategoryNames(),
    ]);
    return {
      syncedAt: run.finishedAt,
      purchases: created.map((purchase) => toCreatedPurchase(purchase, categoryNames)),
    };
  }

  private async findCategoryNames(): Promise<Map<string, string>> {
    const categories = await this.listCategories.execute();
    return new Map(categories.map((category) => [category.id, category.name.value]));
  }
}

function toCreatedPurchase(
  { transaction, account }: TransactionWithAccount,
  categoryNames: ReadonlyMap<string, string>,
): CreatedPurchase {
  const { facts, categoryId } = transaction;
  return {
    accountId: account.id,
    institution: account.institution,
    name: transaction.displayName,
    amount: facts.amount,
    occurredOn: facts.occurredOn,
    installment: facts.installment && {
      number: facts.installment.number,
      total: facts.installment.total,
      purchasedOn: facts.installment.purchasedOn,
    },
    categoryName: categoryId ? (categoryNames.get(categoryId) ?? null) : null,
    needsReview: transaction.classificationStatus === 'needs_review',
    ignored: transaction.ignored,
  };
}
