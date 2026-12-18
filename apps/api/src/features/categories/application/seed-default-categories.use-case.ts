import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { Category } from '../domain/category';
import { CategoryColor } from '../domain/category-color';
import { CategoryName } from '../domain/category-name';
import { DEFAULT_CATEGORIES, DefaultCategory } from '../domain/default-categories';
import { CATEGORY_READER, CategoryReader } from './ports/category.reader';
import { CATEGORY_WRITER, CategoryWriter } from './ports/category.writer';

@Injectable()
export class SeedDefaultCategoriesUseCase {
  constructor(
    @Inject(CATEGORY_READER) private readonly reader: CategoryReader,
    @Inject(CATEGORY_WRITER) private readonly writer: CategoryWriter,
  ) {}

  // Only an empty table is seeded, so renamed or archived defaults are never recreated.
  async execute(): Promise<void> {
    if (await this.reader.hasAny()) {
      return;
    }
    await this.writer.saveMany(DEFAULT_CATEGORIES.map(toCategory));
  }
}

function toCategory(defaultCategory: DefaultCategory): Category {
  return Category.create({
    id: randomUUID(),
    name: CategoryName.create(defaultCategory.name),
    color: CategoryColor.create(defaultCategory.color),
  });
}
