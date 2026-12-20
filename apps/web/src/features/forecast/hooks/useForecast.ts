import { useQuery } from '@tanstack/react-query';
import { fetchForecast } from '../api/forecast-api';
import { FORECAST_QUERY_KEY } from './forecast-query-keys';

export function useForecast() {
  return useQuery({ queryKey: FORECAST_QUERY_KEY, queryFn: fetchForecast });
}
