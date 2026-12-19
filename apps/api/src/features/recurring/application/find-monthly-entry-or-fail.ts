import { MonthlyEntry } from '../domain/monthly-entry';
import { MonthlyEntryNotFoundError } from '../domain/recurring-errors';
import { MonthlyEntryReader } from './ports/monthly-entry.reader';

export async function findMonthlyEntryOrFail(
  reader: MonthlyEntryReader,
  id: string,
): Promise<MonthlyEntry> {
  const entry = await reader.findById(id);
  if (!entry) {
    throw new MonthlyEntryNotFoundError(id);
  }
  return entry;
}
