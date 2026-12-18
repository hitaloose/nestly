import { APP_TIME_ZONE, YearMonth } from '@nestly/shared';
import { useSearchParams } from 'react-router';

const MONTH_PARAM = 'month';

/** The month in the address (?month=2026-12), or the current one. */
export function useSelectedMonth(): [YearMonth, (month: YearMonth) => void] {
  const [searchParams, setSearchParams] = useSearchParams();
  const month = parseMonth(searchParams.get(MONTH_PARAM));
  const selectMonth = (next: YearMonth) => setSearchParams({ [MONTH_PARAM]: next.toString() });
  return [month, selectMonth];
}

function parseMonth(value: string | null): YearMonth {
  try {
    return value ? YearMonth.parse(value) : currentMonth();
  } catch {
    return currentMonth();
  }
}

function currentMonth(): YearMonth {
  return YearMonth.fromDate(new Date(), APP_TIME_ZONE);
}
