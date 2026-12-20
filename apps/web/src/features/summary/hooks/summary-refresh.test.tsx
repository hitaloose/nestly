import { act, renderHook } from '@testing-library/react';
import { createQueryWrapper, createTestQueryClient } from '../../../test/render-with-providers';
import { stubFetch } from '../../../test/stub-fetch';
import { useArchiveCategory } from '../../categories/hooks/useArchiveCategory';
import { useSaveCategory } from '../../categories/hooks/useSaveCategory';
import { useSettleMonthlyEntry } from '../../recurring/hooks/useSettleMonthlyEntry';
import { useRunClassification } from '../../settings/hooks/useRunClassification';
import { useRunSync } from '../../settings/hooks/useRunSync';
import { useCategorizeTransaction } from '../../transactions/hooks/useCategorizeTransaction';
import { SUMMARY_QUERY_KEY } from './summary-query-keys';

interface AnyMutation {
  mutateAsync: (variables: never) => Promise<unknown>;
}

// Each of these changes what Hoje shows: the purchases, the spending, the limits or the names.
const CASES: Array<[string, () => AnyMutation, unknown]> = [
  ['settling a bill', useSettleMonthlyEntry, { id: 'rent' }],
  [
    'categorizing a purchase',
    useCategorizeTransaction,
    { transactionId: 'ifood', categoryId: 'market', rememberMerchant: false },
  ],
  ['syncing', useRunSync, undefined],
  ['classifying', useRunClassification, undefined],
  ['archiving a category', useArchiveCategory, 'market'],
  ['changing a limit', useSaveCategory, { id: 'market', changes: {}, limitCents: 120000 }],
];

describe('summary refresh', () => {
  beforeEach(() => {
    stubFetch(() => ({ status: 200, body: {} }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each(CASES)('refreshes Hoje after %s', async (_, useTheMutation, variables) => {
    const queryClient = createTestQueryClient();
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(useTheMutation, { wrapper: createQueryWrapper(queryClient) });

    await act(() => result.current.mutateAsync(variables as never));

    expect(invalidate).toHaveBeenCalledWith({ queryKey: SUMMARY_QUERY_KEY });
  });
});
