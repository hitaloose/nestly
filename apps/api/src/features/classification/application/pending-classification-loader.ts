import { Injectable } from '@nestjs/common';
import { ListCategoriesUseCase } from '../../categories/application/list-categories.use-case';
import {
  ListUnclassifiedTransactionsUseCase,
  UnclassifiedTransaction,
} from '../../transactions/application/list-unclassified-transactions.use-case';
import { ActiveCategories, toActiveCategories } from './active-categories';

export interface PendingClassification {
  pending: UnclassifiedTransaction[];
  categories: ActiveCategories;
}

@Injectable()
export class PendingClassificationLoader {
  constructor(
    private readonly listUnclassified: ListUnclassifiedTransactionsUseCase,
    private readonly listCategories: ListCategoriesUseCase,
  ) {}

  async load(): Promise<PendingClassification> {
    const pending = await this.listUnclassified.execute();
    const categories = toActiveCategories(await this.listCategories.execute());
    return { pending, categories };
  }
}
