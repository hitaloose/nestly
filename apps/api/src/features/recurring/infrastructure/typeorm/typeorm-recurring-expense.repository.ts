import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RecurringExpenseReader } from '../../application/ports/recurring-expense.reader';
import { RecurringExpenseWriter } from '../../application/ports/recurring-expense.writer';
import { RecurringExpense } from '../../domain/recurring-expense';
import {
  toRecurringExpense,
  toRecurringExpenseOrmEntity,
  toValueVersionOrmEntities,
} from './recurring-expense.mapper';
import { MonthlyEntryOrmEntity } from './monthly-entry.orm-entity';
import { RecurringExpenseOrmEntity } from './recurring-expense.orm-entity';
import { RecurringValueVersionOrmEntity } from './recurring-value-version.orm-entity';

const WITH_VERSIONS = { valueVersions: true } as const;

@Injectable()
export class TypeormRecurringExpenseRepository
  implements RecurringExpenseReader, RecurringExpenseWriter
{
  constructor(
    @InjectRepository(RecurringExpenseOrmEntity)
    private readonly repository: Repository<RecurringExpenseOrmEntity>,
  ) {}

  async findAll(): Promise<RecurringExpense[]> {
    const entities = await this.repository.find({ relations: WITH_VERSIONS });
    return entities.map(toRecurringExpense);
  }

  async findById(id: string): Promise<RecurringExpense | null> {
    const entity = await this.repository.findOne({ where: { id }, relations: WITH_VERSIONS });
    return entity ? toRecurringExpense(entity) : null;
  }

  async save(expense: RecurringExpense): Promise<void> {
    await this.repository.manager.transaction(async (manager) => {
      await manager.save(toRecurringExpenseOrmEntity(expense));
      // Stored versions are history: new ones are added, existing ones are never rewritten.
      await manager
        .createQueryBuilder()
        .insert()
        .into(RecurringValueVersionOrmEntity)
        .values(toValueVersionOrmEntities(expense))
        .orIgnore()
        .execute();
    });
  }

  async deleteWithOpenEntries(id: string): Promise<void> {
    await this.repository.manager.transaction(async (manager) => {
      await manager.delete(MonthlyEntryOrmEntity, { recurringExpenseId: id, status: 'open' });
      // A settled entry left behind makes the foreign key reject this and undo the whole deletion.
      await manager.delete(RecurringExpenseOrmEntity, { id });
    });
  }
}
