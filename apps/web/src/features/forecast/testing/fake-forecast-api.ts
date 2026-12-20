import type { ForecastResponse } from '@nestly/shared';
import type { StubHandler, StubRequest, StubResponse } from '../../../test/stub-fetch';

const FORECAST_PATH = '/api/forecast';

// Mirrors the forecast endpoint the screen uses.
export class FakeForecastApi {
  requestCount = 0;

  constructor(private forecast: ForecastResponse = { months: [] }) {}

  readonly handle: StubHandler = (request) => this.handleRequest(request) ?? notFound();

  setForecast(forecast: ForecastResponse): void {
    this.forecast = forecast;
  }

  handleRequest(request: StubRequest): StubResponse | null {
    if (request.path !== FORECAST_PATH) {
      return null;
    }
    this.requestCount += 1;
    return { status: 200, body: this.forecast };
  }
}

function notFound(): StubResponse {
  return { status: 404, body: { error: 'NotFound', message: 'Not found' } };
}
