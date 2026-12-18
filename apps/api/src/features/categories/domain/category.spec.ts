import { Category } from './category';
import { CategoryColor } from './category-color';
import { CategoryName } from './category-name';

const ID = '7d1f8a0e-4c1b-4f6a-9a39-2a4c6c1e5b10';
const ARCHIVED_AT = new Date('2026-12-18T10:00:00Z');

function createMarket(): Category {
  return Category.create({
    id: ID,
    name: CategoryName.create('Mercado'),
    color: CategoryColor.create('#2A5F96'),
  });
}

describe('Category', () => {
  it('starts active', () => {
    const category = createMarket();

    expect(category.isArchived).toBe(false);
    expect(category.archivedAt).toBeNull();
  });

  it('is renamed', () => {
    const category = createMarket();

    category.rename(CategoryName.create('Supermercado'));

    expect(category.name.value).toBe('Supermercado');
  });

  it('changes its color', () => {
    const category = createMarket();

    category.changeColor(CategoryColor.create('#B23A48'));

    expect(category.color.value).toBe('#B23A48');
  });

  it('is archived at the given moment', () => {
    const category = createMarket();

    category.archive(ARCHIVED_AT);

    expect(category.isArchived).toBe(true);
    expect(category.archivedAt).toEqual(ARCHIVED_AT);
  });

  it('keeps the first archive moment when archived again', () => {
    const category = createMarket();
    category.archive(ARCHIVED_AT);

    category.archive(new Date('2026-12-19T10:00:00Z'));

    expect(category.archivedAt).toEqual(ARCHIVED_AT);
  });

  it('becomes active again when unarchived', () => {
    const category = createMarket();
    category.archive(ARCHIVED_AT);

    category.unarchive();

    expect(category.isArchived).toBe(false);
  });

  it('is restored with its stored state', () => {
    const category = Category.restore({
      id: ID,
      name: CategoryName.create('Lazer'),
      color: CategoryColor.create('#B8417A'),
      archivedAt: ARCHIVED_AT,
    });

    expect(category.id).toBe(ID);
    expect(category.isArchived).toBe(true);
  });
});
