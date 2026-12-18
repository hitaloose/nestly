const API_PREFIX = '/api';
const UNKNOWN_ERROR = 'HttpError';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface ErrorBody {
  error?: unknown;
  message?: unknown;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly error: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(method: HttpMethod, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`${API_PREFIX}${path}`, buildInit(method, body));
  if (!response.ok) {
    throw await toApiError(response);
  }
  return readJson<T>(response);
}

function buildInit(method: HttpMethod, body: unknown): RequestInit {
  if (body === undefined) {
    return { method };
  }
  return { method, body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } };
}

async function readJson<T>(response: Response): Promise<T> {
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

async function toApiError(response: Response): Promise<ApiError> {
  const body = (await readJson<ErrorBody | undefined>(response)) ?? {};
  const error = typeof body.error === 'string' ? body.error : UNKNOWN_ERROR;
  return new ApiError(response.status, error, describeMessage(body.message, response.statusText));
}

// Nest's ValidationPipe answers with a list of messages; domain errors with a single one.
function describeMessage(message: unknown, fallback: string): string {
  if (Array.isArray(message)) {
    return message.join('; ');
  }
  return typeof message === 'string' ? message : fallback;
}

export const httpClient = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  delete: <T = void>(path: string) => request<T>('DELETE', path),
};
