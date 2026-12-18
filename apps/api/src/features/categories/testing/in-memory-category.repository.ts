import { Category, CategoryProps } from '../domain/category';
import { CategoryReader } from '../application/ports/category.reader';
import { CategoryWriter } from '../application/ports/category.writer';

export class InMemoryCategoryRepository implements CategoryReader, CategoryWriter {
  private readonly snapshots = new Map<string, CategoryProps>();

  async findAll(): Promise<Category[]> {
    return [...this.snapshots.values()].map(restoreFrom);
  }

  async findById(id: string): Promise<Category | null> {
    const snapshot = this.snapshots.get(id);
    return snapshot ? restoreFrom(snapshot) : null;
  }

  async findByNormalizedName(normalizedName: string): Promise<Category | null> {
    const all = await this.findAll();
    return all.find((category) => category.name.normalized === normalizedName) ?? null;
  }

  async hasAny(): Promise<boolean> {
    return this.snapshots.size > 0;
  }

  async save(category: Category): Promise<void> {
    this.snapshots.set(category.id, snapshotOf(category));
  }

  async saveMany(categories: readonly Category[]): Promise<void> {
    for (const category of categories) {
      await this.save(category);
    }
  }
}

function snapshotOf(category: Category): CategoryProps {
  return {
    id: category.id,
    name: category.name,
    color: category.color,
    archivedAt: category.archivedAt,
  };
}

function restoreFrom(snapshot: CategoryProps): Category {
  return Category.restore(snapshot);
}
