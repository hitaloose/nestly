import { Inject, Injectable } from '@nestjs/common';
import { Category } from '../domain/category';
import { sortCategoriesByName } from '../domain/sort-categories-by-name';
import { CATEGORY_READER, CategoryReader } from './ports/category.reader';

@Injectable()
export class ListCategoriesUseCase {
  constructor(@Inject(CATEGORY_READER) private readonly reader: CategoryReader) {}

  async execute(): Promise<Category[]> {
    return sortCategoriesByName(await this.reader.findAll());
  }
}
