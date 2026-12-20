import type { YearMonth } from '@nestly/shared';
import { useQuery } from '@tanstack/react-query';
import { fetchBillPayments } from '../api/bill-payments-api';
import { billPaymentsQueryKey } from './recurring-query-keys';

/** Name of the bill each purchase of the month paid, by purchase id. */
export function useBillPayments(month: YearMonth) {
  return useQuery({
    queryKey: billPaymentsQueryKey(month),
    queryFn: () => fetchBillPayments(month),
    select: (payments) => new Map(payments.map((payment) => [payment.transactionId, payment.name])),
  });
}
