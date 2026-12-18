import { Category } from './category';
import { CategoryColor } from './category-color';
import { CategoryName } from './category-name';
import { sortCategoriesByName } from './sort-categories-by-name';

function categoryNamed(name: string): Category {
  return Category.create({
    id: name,
    name: CategoryName.create(name),
    color: CategoryColor.create('#5E6863'),
  });
}

describe('sortCategoriesByName', () => {
  it('sorts alphabetically in pt-BR ignoring case and accents', () => {
    const categories = ['Saúde', 'educação', 'Assinaturas', 'Ônibus', 'Mercado'].map(categoryNamed);

    const names = sortCategoriesByName(categories).map((category) => category.name.value);

    expect(names).toEqual(['Assinaturas', 'educação', 'Mercado', 'Ônibus', 'Saúde']);
  });

  it('does not change the given list', () => {
    const categories = ['Saúde', 'Assinaturas'].map(categoryNamed);

    sortCategoriesByName(categories);

    expect(categories.map((category) => category.name.value)).toEqual(['Saúde', 'Assinaturas']);
  });
});
