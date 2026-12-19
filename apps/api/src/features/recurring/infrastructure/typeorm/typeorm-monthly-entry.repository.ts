import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { YearMonth } from '@nestly/shared';
import { In, Repository } from 'typeorm';
import { MonthlyEntryReader } from '../../application/ports/monthly-entry.reader';
import { MonthlyEntryWriter } from '../../application/ports/monthly-entry.writer';
import { MonthlyEntry } from '../../domain/monthly-entry';
import { toMonthlyEntry, toMonthlyEntryOrmEntity } from './monthly-entry.mapper';
import { MonthlyEntryOrmEntity } from './monthly-entry.orm-entity';

@Injectable()
export class TypeormMonthlyEntryRepository implements MonthlyEntryReader, MonthlyEntryWriter {
  constructor(
    @InjectRepository(MonthlyEntryOrmEntity)
    private readonly repository: Repository<MonthlyEntryOrmEntity>,
  ) {}

  async findById(id: string): Promise<MonthlyEntry | null> {
    const entity = await this.repository.findOneBy({ id });
    return entity ? toMonthlyEntry(entity) : null;
  }

  async findByMonth(month: YearMonth): Promise<MonthlyEntry[]> {
    const entities = await this.repository.findBy({ month: month.toString() });
    return entities.map(toMonthlyEntry);
  }

  async findByRecurringExpenses(recurringExpenseIds: readonly string[]): Promise<MonthlyEntry[]> {
    if (recurringExpenseIds.length === 0) {
      return [];
    }
    const entities = await this.repository.findBy({
      recurringExpenseId: In([...recurringExpenseIds]),
    });
    return entities.map(toMonthlyEntry);
  }

  async findByPaidTransactionIds(transactionIds: readonly string[]): Promise<MonthlyEntry[]> {
    if (transactionIds.length === 0) {
      return [];
    }
    const entities = await this.repository.findBy({
      paidByTransactionId: In([...transactionIds]),
    });
    return entities.map(toMonthlyEntry);
  }

  async save(entry: MonthlyEntry): Promise<void> {
    await this.repository.save(toMonthlyEntryOrmEntity(entry));
  }

  async insertMissing(entries: readonly MonthlyEntry[]): Promise<void> {
    if (entries.length === 0) {
      return;
    }
    // The unique (recurring_expense_id, month) makes a concurrent generation a no-op.
    await this.repository
      .createQueryBuilder()
      .insert()
      .values(entries.map(toMonthlyEntryOrmEntity))
      .orIgnore()
      .execute();
  }
}
