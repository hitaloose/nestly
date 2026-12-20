import { YearMonth } from '@nestly/shared';
import { useBillPayments } from '../../recurring/hooks/useBillPayments';

const YEAR_MONTH_LENGTH = 'YYYY-MM'.length;
const NO_PAID_BILLS: ReadonlyMap<string, string> = new Map();

/** Bill paid by each purchase of today and yesterday, which may fall in the previous month. */
export function usePaidBills(today: string, yesterday: string): ReadonlyMap<string, string> {
  const { data: todayMonth = NO_PAID_BILLS } = useBillPayments(monthOf(today));
  const { data: yesterdayMonth = NO_PAID_BILLS } = useBillPayments(monthOf(yesterday));
  return new Map([...yesterdayMonth, ...todayMonth]);
}

function monthOf(calendarDate: string): YearMonth {
  return YearMonth.parse(calendarDate.slice(0, YEAR_MONTH_LENGTH));
}
