import { CategoryLimit } from '../../domain/category-limit';

export const CATEGORY_LIMIT_WRITER = Symbol('CategoryLimitWriter');

export interface CategoryLimitWriter {
  /** Replaces the version of the same category and month, if there is one. */
  save(limit: CategoryLimit): Promise<void>;
}
