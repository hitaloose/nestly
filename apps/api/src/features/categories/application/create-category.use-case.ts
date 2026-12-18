import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { Category } from '../domain/category';
import { CategoryColor } from '../domain/category-color';
import { CategoryName } from '../domain/category-name';
import { ensureCategoryNameIsAvailable } from './ensure-category-name-is-available';
import { CATEGORY_READER, CategoryReader } from './ports/category.reader';
import { CATEGORY_WRITER, CategoryWriter } from './ports/category.writer';

export interface CreateCategoryInput {
  name: string;
  color: string;
}

@Injectable()
export class CreateCategoryUseCase {
  constructor(
    @Inject(CATEGORY_READER) private readonly reader: CategoryReader,
    @Inject(CATEGORY_WRITER) private readonly writer: CategoryWriter,
  ) {}

  async execute(input: CreateCategoryInput): Promise<Category> {
    const name = CategoryName.create(input.name);
    const color = CategoryColor.create(input.color);
    await ensureCategoryNameIsAvailable(this.reader, name);
    const category = Category.create({ id: randomUUID(), name, color });
    await this.writer.save(category);
    return category;
  }
}
