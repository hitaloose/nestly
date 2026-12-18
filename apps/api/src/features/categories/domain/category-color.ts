import { InvalidCategoryColorError } from './category-errors';

const HEX_COLOR = /^#[0-9A-F]{6}$/;

export class CategoryColor {
  private constructor(readonly value: string) {}

  static create(raw: string): CategoryColor {
    const value = raw.toUpperCase();
    if (!HEX_COLOR.test(value)) {
      throw new InvalidCategoryColorError(raw);
    }
    return new CategoryColor(value);
  }
}
