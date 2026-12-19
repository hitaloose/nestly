import type { LearnedMerchantCountsResponse } from '@nestly/shared';
import { useQuery } from '@tanstack/react-query';
import { fetchLearnedMerchantCounts } from '../api/learned-merchants-api';
import { LEARNED_MERCHANTS_QUERY_KEY } from './learned-merchant-query-keys';

export type LearnedMerchantCounts = ReadonlyMap<string, number>;

const NO_LEARNED_MERCHANTS: LearnedMerchantCounts = new Map();

/** Learned merchants by category id; a category without rules is absent. */
export function useLearnedMerchantCounts(): LearnedMerchantCounts {
  const { data } = useQuery({
    queryKey: LEARNED_MERCHANTS_QUERY_KEY,
    queryFn: fetchLearnedMerchantCounts,
    select: toCountsByCategory,
  });
  return data ?? NO_LEARNED_MERCHANTS;
}

function toCountsByCategory(counts: LearnedMerchantCountsResponse): LearnedMerchantCounts {
  return new Map(counts.map(({ categoryId, count }) => [categoryId, count]));
}
