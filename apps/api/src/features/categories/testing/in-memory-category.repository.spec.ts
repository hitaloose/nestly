import { describeCategoryRepositoryContract } from './category-repository.contract';
import { InMemoryCategoryRepository } from './in-memory-category.repository';

describe('InMemoryCategoryRepository', () => {
  describeCategoryRepositoryContract(async () => new InMemoryCategoryRepository());
});
