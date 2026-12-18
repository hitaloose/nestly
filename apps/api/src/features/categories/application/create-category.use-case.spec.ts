import {
  CategoryNameAlreadyExistsError,
  InvalidCategoryColorError,
} from '../domain/category-errors';
import { InMemoryCategoryRepository } from '../testing/in-memory-category.repository';
import { CreateCategoryUseCase } from './create-category.use-case';

describe('CreateCategoryUseCase', () => {
  let repository: InMemoryCategoryRepository;
  let createCategory: CreateCategoryUseCase;

  beforeEach(() => {
    repository = new InMemoryCategoryRepository();
    createCategory = new CreateCategoryUseCase(repository, repository);
  });

  it('creates an active category with the given name and color', async () => {
    const category = await createCategory.execute({ name: ' Farmácia ', color: '#b23a48' });

    const stored = await repository.findById(category.id);
    expect(stored?.name.value).toBe('Farmácia');
    expect(stored?.color.value).toBe('#B23A48');
    expect(stored?.isArchived).toBe(false);
  });

  it('gives each category its own id', async () => {
    const first = await createCategory.execute({ name: 'Farmácia', color: '#B23A48' });
    const second = await createCategory.execute({ name: 'Pets', color: '#7A5F17' });

    expect(first.id).not.toBe(second.id);
  });

  it('rejects a name that only differs by accents from an archived category', async () => {
    const health = await createCategory.execute({ name: 'Saúde', color: '#B23A48' });
    health.archive(new Date('2026-12-18T10:00:00Z'));
    await repository.save(health);

    await expect(createCategory.execute({ name: 'SAUDE', color: '#B23A48' })).rejects.toThrow(
      CategoryNameAlreadyExistsError,
    );
  });

  it('rejects an invalid color without saving anything', async () => {
    await expect(createCategory.execute({ name: 'Pets', color: 'blue' })).rejects.toThrow(
      InvalidCategoryColorError,
    );
    expect(await repository.hasAny()).toBe(false);
  });
});
