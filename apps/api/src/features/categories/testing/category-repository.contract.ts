import { Category } from '../domain/category';
import { CategoryColor } from '../domain/category-color';
import { CategoryName } from '../domain/category-name';
import { CategoryReader } from '../application/ports/category.reader';
import { CategoryWriter } from '../application/ports/category.writer';

export type CategoryRepository = CategoryReader & CategoryWriter;

const MARKET_ID = '0b7e3a52-1f43-4d5e-9a0c-6f1b2c3d4e51';
const HEALTH_ID = '1c8f4b63-2a54-4e6f-8b1d-7a2c3d4e5f62';
const ARCHIVED_AT = new Date('2026-12-18T13:00:00.000Z');

function buildCategory(id: string, name: string): Category {
  return Category.create({
    id,
    name: CategoryName.create(name),
    color: CategoryColor.create('#2A5F96'),
  });
}

export function describeCategoryRepositoryContract(
  createRepository: () => Promise<CategoryRepository>,
): void {
  let repository: CategoryRepository;

  beforeEach(async () => {
    repository = await createRepository();
  });

  it('reports no categories when empty', async () => {
    expect(await repository.hasAny()).toBe(false);
    expect(await repository.findAll()).toEqual([]);
  });

  it('finds a saved category by id with its whole state', async () => {
    const category = buildCategory(MARKET_ID, 'Mercado');
    category.archive(ARCHIVED_AT);
    await repository.save(category);

    const found = await repository.findById(MARKET_ID);

    expect(found?.name.value).toBe('Mercado');
    expect(found?.color.value).toBe('#2A5F96');
    expect(found?.archivedAt).toEqual(ARCHIVED_AT);
  });

  it('answers null for an unknown id', async () => {
    expect(await repository.findById(MARKET_ID)).toBeNull();
  });

  it('updates a category saved again', async () => {
    const category = buildCategory(MARKET_ID, 'Mercado');
    await repository.save(category);

    category.rename(CategoryName.create('Supermercado'));
    await repository.save(category);

    const all = await repository.findAll();
    expect(all.map((found) => found.name.value)).toEqual(['Supermercado']);
  });

  it('does not change the stored category until it is saved', async () => {
    await repository.save(buildCategory(MARKET_ID, 'Mercado'));

    const found = await repository.findById(MARKET_ID);
    found?.rename(CategoryName.create('Supermercado'));

    expect((await repository.findById(MARKET_ID))?.name.value).toBe('Mercado');
  });

  it('saves many categories at once', async () => {
    await repository.saveMany([
      buildCategory(MARKET_ID, 'Mercado'),
      buildCategory(HEALTH_ID, 'Saúde'),
    ]);

    expect(await repository.hasAny()).toBe(true);
    expect(await repository.findAll()).toHaveLength(2);
  });

  it('finds a category by its normalized name, archived or not', async () => {
    const health = buildCategory(HEALTH_ID, 'Saúde');
    health.archive(ARCHIVED_AT);
    await repository.save(health);

    const found = await repository.findByNormalizedName('saude');

    expect(found?.id).toBe(HEALTH_ID);
  });

  it('answers null when no category has the normalized name', async () => {
    await repository.save(buildCategory(HEALTH_ID, 'Saúde'));

    expect(await repository.findByNormalizedName('lazer')).toBeNull();
  });
}
