import type { AdjustRecurringValueRequest } from '@nestly/shared';
import { adjustRecurringValue } from '../api/recurring-api';
import { useRecurringMutation } from './useRecurringMutation';

interface AdjustRecurringValueVariables extends AdjustRecurringValueRequest {
  id: string;
}

export function useAdjustRecurringValue() {
  return useRecurringMutation(({ id, ...request }: AdjustRecurringValueVariables) =>
    adjustRecurringValue(id, request),
  );
}
