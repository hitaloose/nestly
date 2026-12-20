import { act, renderHook } from '@testing-library/react';
import { createQueryWrapper, createTestQueryClient } from '../../../test/render-with-providers';
import { stubFetch } from '../../../test/stub-fetch';
import { useArchiveCategory } from '../../categories/hooks/useArchiveCategory';
import { useSettleMonthlyEntry } from '../../recurring/hooks/useSettleMonthlyEntry';
import { useRunClassification } from '../../settings/hooks/useRunClassification';
import { useRunSync } from '../../settings/hooks/useRunSync';
import { useCategorizeTransaction } from '../../transactions/hooks/useCategorizeTransaction';
import { BUDGET_QUERY_KEY } from './budget-query-keys';

interface AnyMutation {
  mutateAsync: (variables: never) => Promise<unknown>;
}

// Each of these changes what the budget shows: the spending, the categories or their names.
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
];

describe('budget refresh', () => {
  beforeEach(() => {
    stubFetch(() => ({ status: 200, body: {} }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each(CASES)('refreshes the budget after %s', async (_, useTheMutation, variables) => {
    const queryClient = createTestQueryClient();
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(useTheMutation, { wrapper: createQueryWrapper(queryClient) });

    await act(() => result.current.mutateAsync(variables as never));

    expect(invalidate).toHaveBeenCalledWith({ queryKey: BUDGET_QUERY_KEY });
  });
});
