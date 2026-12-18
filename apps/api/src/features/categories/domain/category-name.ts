import { CATEGORY_NAME_MAX_LENGTH } from '@nestly/shared';
import { InvalidCategoryNameError } from './category-errors';

const LOCALE = 'pt-BR';
const COMBINING_DIACRITICS = /\p{Diacritic}/gu;

export class CategoryName {
  private constructor(readonly value: string) {}

  static create(raw: string): CategoryName {
    const value = raw.trim();
    if (value.length === 0 || value.length > CATEGORY_NAME_MAX_LENGTH) {
      throw new InvalidCategoryNameError();
    }
    return new CategoryName(value);
  }

  get normalized(): string {
    return removeAccents(this.value).toLocaleLowerCase(LOCALE);
  }

  isSameAs(other: CategoryName): boolean {
    return this.normalized === other.normalized;
  }
}

function removeAccents(text: string): string {
  return text.normalize('NFD').replace(COMBINING_DIACRITICS, '');
}
