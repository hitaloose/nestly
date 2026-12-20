import { CategoryLimitReader } from '../application/ports/category-limit.reader';
import { CategoryLimitWriter } from '../application/ports/category-limit.writer';
import { CategoryLimit } from '../domain/category-limit';

export class InMemoryCategoryLimitRepository implements CategoryLimitReader, CategoryLimitWriter {
  private readonly limits = new Map<string, CategoryLimit>();

  async findAll(): Promise<CategoryLimit[]> {
    return [...this.limits.values()];
  }

  async save(limit: CategoryLimit): Promise<void> {
    this.limits.set(`${limit.categoryId}:${limit.effectiveFrom.toString()}`, limit);
  }
}
