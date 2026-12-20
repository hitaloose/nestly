import { describeCategoryLimitRepositoryContract } from './category-limit-repository.contract';
import { InMemoryCategoryLimitRepository } from './in-memory-category-limit.repository';

describe('InMemoryCategoryLimitRepository', () => {
  describeCategoryLimitRepositoryContract(async () => new InMemoryCategoryLimitRepository());
});
