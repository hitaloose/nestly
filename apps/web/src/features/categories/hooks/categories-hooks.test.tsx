import { act, renderHook, waitFor } from '@testing-library/react';
import { createQueryWrapper } from '../../../test/render-with-providers';
import { stubFetch } from '../../../test/stub-fetch';
import { FakeCategoriesApi } from '../testing/fake-categories-api';
import { useArchiveCategory } from './useArchiveCategory';
import { useCategories } from './useCategories';
import { useCreateCategory } from './useCreateCategory';

const MARKET = { id: 'market', name: 'Mercado', color: '#2A5F96', archived: false };

function renderCategoryHooks() {
  return renderHook(
    () => ({
      categories: useCategories(),
      create: useCreateCategory(),
      archive: useArchiveCategory(),
    }),
    { wrapper: createQueryWrapper() },
  );
}

describe('category hooks', () => {
  beforeEach(() => {
    stubFetch(new FakeCategoriesApi([MARKET]).handle);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads the categories', async () => {
    const { result } = renderCategoryHooks();

    await waitFor(() => expect(result.current.categories.data).toEqual([MARKET]));
  });

  it('refreshes the list after creating a category', async () => {
    const { result } = renderCategoryHooks();
    await waitFor(() => expect(result.current.categories.isSuccess).toBe(true));

    await act(() => result.current.create.mutateAsync({ name: 'Farmácia', color: '#B23A48' }));

    await waitFor(() =>
      expect(result.current.categories.data?.map(({ name }) => name)).toEqual([
        'Farmácia',
        'Mercado',
      ]),
    );
  });

  it('refreshes the list after archiving a category', async () => {
    const { result } = renderCategoryHooks();
    await waitFor(() => expect(result.current.categories.isSuccess).toBe(true));

    await act(() => result.current.archive.mutateAsync('market'));

    await waitFor(() => expect(result.current.categories.data?.[0]?.archived).toBe(true));
  });
});
