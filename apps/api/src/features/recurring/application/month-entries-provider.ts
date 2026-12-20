import { Inject, Injectable } from '@nestjs/common';
import { YearMonth } from '@nestly/shared';
import { CLOCK, Clock } from '../../../shared/domain/clock';
import { MonthlyEntry } from '../domain/monthly-entry';
import { RecurringExpense } from '../domain/recurring-expense';
import { currentMonthOf } from '../../../shared/domain/current-month';
import { MonthlyEntryFactory } from './monthly-entry-factory';
import { MonthlyEntryGenerator } from './monthly-entry-generator';

export interface MonthEntries {
  entries: MonthlyEntry[];
  /** Future months are only projected: their entries are not stored. */
  projected: boolean;
}

@Injectable()
export class MonthEntriesProvider {
  constructor(
    private readonly generator: MonthlyEntryGenerator,
    private readonly factory: MonthlyEntryFactory,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async entriesFor(
    month: YearMonth,
    activeExpenses: readonly RecurringExpense[],
  ): Promise<MonthEntries> {
    if (month.isAfter(currentMonthOf(this.clock))) {
      return { entries: await this.factory.buildFor(month, activeExpenses), projected: true };
    }
    return { entries: await this.generator.entriesFor(month, activeExpenses), projected: false };
  }
}
