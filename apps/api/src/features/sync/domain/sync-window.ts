import { TZDate } from '@date-fns/tz';
import { APP_TIME_ZONE } from '@nestly/shared';
import { format, subDays } from 'date-fns';

// Pluggy has no "updated since" filter and new transactions may carry old dates,
// so every sync reads a fixed window and upserts by Pluggy id.
export const SYNC_WINDOW_DAYS = 90;

/** First local date (YYYY-MM-DD) a sync reads. */
export function syncWindowStart(now: Date): string {
  return format(subDays(new TZDate(now, APP_TIME_ZONE), SYNC_WINDOW_DAYS), 'yyyy-MM-dd');
}
