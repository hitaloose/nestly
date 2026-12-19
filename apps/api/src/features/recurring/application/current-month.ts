import { APP_TIME_ZONE, YearMonth } from '@nestly/shared';
import { Clock } from '../../../shared/domain/clock';

export function currentMonthOf(clock: Clock): YearMonth {
  return YearMonth.fromDate(clock.now(), APP_TIME_ZONE);
}
