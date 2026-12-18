import { Category } from '../../domain/category';

export const CATEGORY_READER = Symbol('CategoryReader');

export interface CategoryReader {
  findAll(): Promise<Category[]>;
  findById(id: string): Promise<Category | null>;
  findByNormalizedName(normalizedName: string): Promise<Category | null>;
  hasAny(): Promise<boolean>;
}
