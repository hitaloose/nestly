import { FIRST_DUE_DAY, LAST_DUE_DAY } from '@nestly/shared';

/** The due day typed by the user, or null when it is not a day from 1 to 31. */
export function parseDueDayInput(text: string): number | null {
  const day = Number(text.trim());
  if (text.trim() === '' || !Number.isInteger(day) || day < FIRST_DUE_DAY || day > LAST_DUE_DAY) {
    return null;
  }
  return day;
}
