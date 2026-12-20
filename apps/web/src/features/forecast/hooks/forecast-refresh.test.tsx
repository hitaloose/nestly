import { act, renderHook } from '@testing-library/react';
import { createQueryWrapper, createTestQueryClient } from '../../../test/render-with-providers';
import { stubFetch } from '../../../test/stub-fetch';
import { useArchiveCategory } from '../../categories/hooks/useArchiveCategory';
import { useSaveCategory } from '../../categories/hooks/useSaveCategory';
import { useAdjustRecurringValue } from '../../recurring/hooks/useAdjustRecurringValue';
import { useLinkEntryPayment } from '../../recurring/hooks/useLinkEntryPayment';
import { useSettleMonthlyEntry } from '../../recurring/hooks/useSettleMonthlyEntry';
import { useRunSync } from '../../settings/hooks/useRunSync';
import { FORECAST_QUERY_KEY } from './forecast-query-keys';

interface AnyMutation {
  mutateAsync: (variables: never) => Promise<unknown>;
}

// Each of these changes a coming month: its bills, its recurring expenses or its planned budget.
const CASES: Array<[string, () => AnyMutation, unknown]> = [
  ['settling a bill', useSettleMonthlyEntry, { id: 'energy', actualCents: 21000 }],
  [
    'linking the purchase that paid a bill',
    useLinkEntryPayment,
    { entryId: 'netflix', transactionId: 'nubank-netflix' },
  ],
  [
    'adjusting a recurring value',
    useAdjustRecurringValue,
    { id: 'rent', amountCents: 200000, effectiveFrom: '2027-02' },
  ],
  ['syncing', useRunSync, undefined],
  ['changing a category limit', useSaveCategory, { id: 'market', changes: {}, limitCents: 150000 }],
  ['archiving a category', useArchiveCategory, 'market'],
];

describe('forecast refresh', () => {
  beforeEach(() => {
    stubFetch(() => ({ status: 200, body: {} }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each(CASES)('refreshes the forecast after %s', async (_, useTheMutation, variables) => {
    const queryClient = createTestQueryClient();
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(useTheMutation, { wrapper: createQueryWrapper(queryClient) });

    await act(() => result.current.mutateAsync(variables as never));

    expect(invalidate).toHaveBeenCalledWith({ queryKey: FORECAST_QUERY_KEY });
  });
});
