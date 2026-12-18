import { CategoryColor } from './category-color';
import { InvalidCategoryColorError } from './category-errors';

describe('CategoryColor', () => {
  it('keeps a valid #RRGGBB color in uppercase', () => {
    expect(CategoryColor.create('#2a5f96').value).toBe('#2A5F96');
  });

  it.each(['2A5F96', '#2A5F9', '#2A5F96FF', '#GGGGGG', 'blue', ''])('rejects "%s"', (color) => {
    expect(() => CategoryColor.create(color)).toThrow(InvalidCategoryColorError);
  });
});
