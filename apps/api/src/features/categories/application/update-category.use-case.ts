import { Inject, Injectable } from '@nestjs/common';
import { Category } from '../domain/category';
import { CategoryColor } from '../domain/category-color';
import { CategoryName } from '../domain/category-name';
import { ensureCategoryNameIsAvailable } from './ensure-category-name-is-available';
import { findCategoryOrFail } from './find-category-or-fail';
import { CATEGORY_READER, CategoryReader } from './ports/category.reader';
import { CATEGORY_WRITER, CategoryWriter } from './ports/category.writer';

export interface UpdateCategoryInput {
  id: string;
  name?: string;
  color?: string;
}

@Injectable()
export class UpdateCategoryUseCase {
  constructor(
    @Inject(CATEGORY_READER) private readonly reader: CategoryReader,
    @Inject(CATEGORY_WRITER) private readonly writer: CategoryWriter,
  ) {}

  async execute(input: UpdateCategoryInput): Promise<Category> {
    const category = await findCategoryOrFail(this.reader, input.id);
    await this.renameIfGiven(category, input.name);
    this.changeColorIfGiven(category, input.color);
    await this.writer.save(category);
    return category;
  }

  private async renameIfGiven(category: Category, rawName?: string): Promise<void> {
    if (rawName === undefined) {
      return;
    }
    const name = CategoryName.create(rawName);
    await ensureCategoryNameIsAvailable(this.reader, name, category.id);
    category.rename(name);
  }

  private changeColorIfGiven(category: Category, rawColor?: string): void {
    if (rawColor === undefined) {
      return;
    }
    category.changeColor(CategoryColor.create(rawColor));
  }
}
