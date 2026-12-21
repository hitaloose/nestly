import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { YearMonth } from '@nestly/shared';
import {
  And,
  Between,
  FindOptionsWhere,
  In,
  IsNull,
  LessThan,
  MoreThanOrEqual,
  Not,
  Repository,
} from 'typeorm';
import { CalendarDate } from '../../../../shared/domain/calendar-date';
import { TransactionReader } from '../../application/ports/transaction.reader';
import { TransactionWriter } from '../../application/ports/transaction.writer';
import { Transaction } from '../../domain/transaction';
import { TransactionFingerprint } from '../../domain/transaction-fingerprint';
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

  async findInPeriod(from: CalendarDate, to: CalendarDate): Promise<Transaction[]> {
    const entities = await this.repository.findBy({ occurredOn: Between(from.value, to.value) });
    return entities.map(toTransaction);
  }

  async findByPluggyIds(pluggyTransactionIds: readonly string[]): Promise<Transaction[]> {
    const entities = await this.repository.findBy({
      pluggyTransactionId: In([...pluggyTransactionIds]),
    });
    return entities.map(toTransaction);
  }

  async findByFingerprints(
    fingerprints: readonly TransactionFingerprint[],
  ): Promise<Transaction[]> {
    if (fingerprints.length === 0) {
      return [];
    }
    const entities = await this.repository.findBy(fingerprints.map(toFingerprintWhere));
    return entities.map(toTransaction);
  }

  async findById(id: string): Promise<Transaction | null> {
    const entity = await this.repository.findOneBy({ id });
    return entity ? toTransaction(entity) : null;
  }

  async findByIds(ids: readonly string[]): Promise<Transaction[]> {
    if (ids.length === 0) {
      return [];
    }
    const entities = await this.repository.findBy({ id: In([...ids]) });
    return entities.map(toTransaction);
  }

  async findUnclassified(): Promise<Transaction[]> {
    const entities = await this.repository.findBy({ classificationStatus: 'unclassified' });
    return entities.map(toTransaction);
  }

  async findReclassifiableByMerchantKey(merchantKey: string): Promise<Transaction[]> {
    const entities = await this.repository.findBy({
      merchantKey,
      classificationStatus: Not('manual'),
    });
    return entities.map(toTransaction);
  }

  async saveMany(transactions: readonly Transaction[]): Promise<void> {
    await this.repository.save(transactions.map(toTransactionOrmEntity));
  }
}

function toFingerprintWhere(
  fingerprint: TransactionFingerprint,
): FindOptionsWhere<TransactionOrmEntity> {
  return {
    accountId: fingerprint.accountId,
    occurredOn: fingerprint.occurredOn.value,
    amountCents: fingerprint.amount.cents,
    description: fingerprint.description,
    installmentNumber: fingerprint.installmentNumber ?? IsNull(),
  };
}

function firstDayOf(month: YearMonth): string {
  return `${month.toString()}-01`;
}
