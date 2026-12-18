import { CategoryName } from './category-name';
import { InvalidCategoryNameError } from './category-errors';

describe('CategoryName', () => {
  it('trims surrounding spaces', () => {
    expect(CategoryName.create('  Farmácia  ').value).toBe('Farmácia');
  });

  it('rejects a blank name', () => {
    expect(() => CategoryName.create('   ')).toThrow(InvalidCategoryNameError);
  });

  it('accepts a name with exactly 40 characters', () => {
    const name = 'a'.repeat(40);

    expect(CategoryName.create(name).value).toBe(name);
  });

  it('rejects a name longer than 40 characters', () => {
    expect(() => CategoryName.create('a'.repeat(41))).toThrow(InvalidCategoryNameError);
  });

  it('normalizes ignoring case and accents', () => {
    expect(CategoryName.create('Educação').normalized).toBe('educacao');
    expect(CategoryName.create('SAÚDE').normalized).toBe('saude');
  });

  it('tells whether two names are the same ignoring case and accents', () => {
    const name = CategoryName.create('Saúde');

    expect(name.isSameAs(CategoryName.create('saude'))).toBe(true);
    expect(name.isSameAs(CategoryName.create('Lazer'))).toBe(false);
  });
});
