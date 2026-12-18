import { stubFetch } from '../../../test/stub-fetch';
import {
  archiveCategory,
  createCategory,
  fetchCategories,
  unarchiveCategory,
  updateCategory,
} from './categories-api';

const MARKET = { id: 'market', name: 'Mercado', color: '#2A5F96', archived: false };

describe('categories api', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches the categories', async () => {
    const fetchSpy = stubFetch(() => ({ status: 200, body: [MARKET] }));

    expect(await fetchCategories()).toEqual([MARKET]);
    expect(fetchSpy).toHaveBeenCalledWith('/api/categories', { method: 'GET' });
  });

  it('creates a category', async () => {
    const fetchSpy = stubFetch(() => ({ status: 201, body: MARKET }));

    await createCategory({ name: 'Mercado', color: '#2A5F96' });

    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/categories',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ name: 'Mercado', color: '#2A5F96' }),
      }),
    );
  });

  it('updates a category', async () => {
    const fetchSpy = stubFetch(() => ({ status: 200, body: MARKET }));

    await updateCategory('market', { name: 'Supermercado' });

    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/categories/market',
      expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ name: 'Supermercado' }) }),
    );
  });

  it('archives and unarchives a category', async () => {
    const fetchSpy = stubFetch(() => ({ status: 200, body: MARKET }));

    await archiveCategory('market');
    await unarchiveCategory('market');

    expect(fetchSpy).toHaveBeenNthCalledWith(1, '/api/categories/market/archive', {
      method: 'POST',
    });
    expect(fetchSpy).toHaveBeenNthCalledWith(2, '/api/categories/market/unarchive', {
      method: 'POST',
    });
  });
});
