import { MonthlyEntry } from '../../domain/monthly-entry';

export const MONTHLY_ENTRY_WRITER = Symbol('MonthlyEntryWriter');

export interface MonthlyEntryWriter {
  save(entry: MonthlyEntry): Promise<void>;
  /** Inserts the entries whose expense has no entry in that month yet; keeps the existing ones. */
  insertMissing(entries: readonly MonthlyEntry[]): Promise<void>;
}
