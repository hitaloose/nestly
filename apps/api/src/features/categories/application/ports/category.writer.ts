import { Category } from '../../domain/category';

export const CATEGORY_WRITER = Symbol('CategoryWriter');

export interface CategoryWriter {
  save(category: Category): Promise<void>;
  saveMany(categories: readonly Category[]): Promise<void>;
}
