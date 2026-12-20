import type { ForecastResponse } from '@nestly/shared';
import { httpClient } from '../../../shared/lib/http-client';

const FORECAST_PATH = '/forecast';

export function fetchForecast(): Promise<ForecastResponse> {
  return httpClient.get<ForecastResponse>(FORECAST_PATH);
}
