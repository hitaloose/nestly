import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { YearMonth } from '@nestly/shared';
import { And, In, LessThan, MoreThanOrEqual, Repository } from 'typeorm';
import { TransactionReader } from '../../application/ports/transaction.reader';
import { TransactionWriter } from '../../application/ports/transaction.writer';
import { Transaction } from '../../domain/transaction';
import { toTransaction, toTransactionOrmEntity } from './transaction.mapper';
import { TransactionOrmEntity } from './transaction.orm-entity';

@Injectable()
export class TypeormTransactionRepository implements TransactionReader, TransactionWriter {
  constructor(
    @InjectRepository(TransactionOrmEntity)
    private readonly repository: Repository<TransactionOrmEntity>,
  ) {}

  async findByMonth(month: YearMonth): Promise<Transaction[]> {
    const entities = await this.repository.findBy({
      occurredOn: And(MoreThanOrEqual(firstDayOf(month)), LessThan(firstDayOf(month.next()))),
    });
    return entities.map(toTransaction);
  }

  async findByPluggyIds(pluggyTransactionIds: readonly string[]): Promise<Transaction[]> {
    const entities = await this.repository.findBy({
      pluggyTransactionId: In([...pluggyTransactionIds]),
    });
    return entities.map(toTransaction);
  }

  async saveMany(transactions: readonly Transaction[]): Promise<void> {
    await this.repository.save(transactions.map(toTransactionOrmEntity));
  }
}

function firstDayOf(month: YearMonth): string {
  return `${month.toString()}-01`;
}
