export interface StubRequest {
  method: string;
  path: string;
  body: unknown;
}

export interface StubResponse {
  status: number;
  body?: unknown;
}

export type StubHandler = (request: StubRequest) => StubResponse;

export function stubFetch(handler: StubHandler) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const { status, body } = handler(toStubRequest(input, init));
    return new Response(body === undefined ? null : JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  });
}

function toStubRequest(input: RequestInfo | URL, init?: RequestInit): StubRequest {
  return {
    method: init?.method ?? 'GET',
    path: String(input),
    body: typeof init?.body === 'string' ? JSON.parse(init.body) : undefined,
  };
}
