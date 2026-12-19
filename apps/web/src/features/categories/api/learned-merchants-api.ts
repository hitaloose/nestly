import type { LearnedMerchantCountsResponse } from '@nestly/shared';
import { httpClient } from '../../../shared/lib/http-client';

export function fetchLearnedMerchantCounts(): Promise<LearnedMerchantCountsResponse> {
  return httpClient.get<LearnedMerchantCountsResponse>('/classification/learned-merchants');
}
