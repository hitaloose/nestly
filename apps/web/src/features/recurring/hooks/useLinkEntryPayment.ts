import { linkEntryPayment } from '../api/monthly-entries-api';
import { useRecurringMutation } from './useRecurringMutation';

interface LinkEntryPaymentVariables {
  entryId: string;
  transactionId: string;
}

export function useLinkEntryPayment() {
  return useRecurringMutation(({ entryId, transactionId }: LinkEntryPaymentVariables) =>
    linkEntryPayment(entryId, { transactionId }),
  );
}
