import { ApiError, httpClient } from './http-client';

function mockFetchResponse(status: number, body?: unknown) {
  const response = new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(response);
}

describe('httpClient', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('gets JSON from the api prefix', async () => {
    const fetchSpy = mockFetchResponse(200, { status: 'ok' });

    const body = await httpClient.get<{ status: string }>('/health');

    expect(body).toEqual({ status: 'ok' });
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/health',
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('sends a JSON body', async () => {
    const fetchSpy = mockFetchResponse(201, { id: '1' });

    await httpClient.post('/categories', { name: 'Pets' });

    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/categories',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ name: 'Pets' }),
        headers: { 'Content-Type': 'application/json' },
      }),
    );
  });

  it('returns undefined for an empty response', async () => {
    mockFetchResponse(204);

    await expect(httpClient.delete('/categories/1')).resolves.toBeUndefined();
  });

  it('throws an ApiError with the domain error from the body', async () => {
    mockFetchResponse(404, { error: 'CategoryNotFoundError', message: 'Category not found' });

    const failure = httpClient.get('/categories/1');

    await expect(failure).rejects.toBeInstanceOf(ApiError);
    await expect(failure).rejects.toMatchObject({
      status: 404,
      error: 'CategoryNotFoundError',
      message: 'Category not found',
    });
  });
});
