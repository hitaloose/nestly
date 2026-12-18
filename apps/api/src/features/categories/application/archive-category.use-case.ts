import { Inject, Injectable } from '@nestjs/common';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import { Category } from '../domain/category';
import { findCategoryOrFail } from './find-category-or-fail';
import { CATEGORY_READER, CategoryReader } from './ports/category.reader';
import { CATEGORY_WRITER, CategoryWriter } from './ports/category.writer';

@Injectable()
export class ArchiveCategoryUseCase {
  constructor(
    @Inject(CATEGORY_READER) private readonly reader: CategoryReader,
    @Inject(CATEGORY_WRITER) private readonly writer: CategoryWriter,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(id: string): Promise<Category> {
    const category = await findCategoryOrFail(this.reader, id);
    category.archive(this.clock.now());
    await this.writer.save(category);
    return category;
  }
}
