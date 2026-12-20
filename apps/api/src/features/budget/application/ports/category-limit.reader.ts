import { CategoryLimit } from '../../domain/category-limit';

export const CATEGORY_LIMIT_READER = Symbol('CategoryLimitReader');

export interface CategoryLimitReader {
  /** Every version of every category; one row per category and month, so the table stays small. */
  findAll(): Promise<CategoryLimit[]>;
}
