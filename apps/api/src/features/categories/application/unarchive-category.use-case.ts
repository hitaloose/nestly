import { Inject, Injectable } from '@nestjs/common';
import { Category } from '../domain/category';
import { findCategoryOrFail } from './find-category-or-fail';
import { CATEGORY_READER, CategoryReader } from './ports/category.reader';
import { CATEGORY_WRITER, CategoryWriter } from './ports/category.writer';

@Injectable()
export class UnarchiveCategoryUseCase {
  constructor(
    @Inject(CATEGORY_READER) private readonly reader: CategoryReader,
    @Inject(CATEGORY_WRITER) private readonly writer: CategoryWriter,
  ) {}

  async execute(id: string): Promise<Category> {
    const category = await findCategoryOrFail(this.reader, id);
    category.unarchive();
    await this.writer.save(category);
    return category;
  }
}
