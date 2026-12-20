import { APP_TIME_ZONE, YearMonth } from '@nestly/shared';
import { Clock } from './clock';

export function currentMonthOf(clock: Clock): YearMonth {
  return YearMonth.fromDate(clock.now(), APP_TIME_ZONE);
}
