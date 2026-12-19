import { Inject, Injectable } from '@nestjs/common';
import { Category } from '../domain/category';
import { InactiveCategoryError } from '../domain/category-errors';
import { CATEGORY_READER, CategoryReader } from './ports/category.reader';

/** For other features that may only point at a category that exists and is not archived. */
@Injectable()
export class GetActiveCategoryUseCase {
  constructor(@Inject(CATEGORY_READER) private readonly reader: CategoryReader) {}

  async execute(id: string): Promise<Category> {
    const category = await this.reader.findById(id);
    if (!category || category.isArchived) {
      throw new InactiveCategoryError(id);
    }
    return category;
  }
}
