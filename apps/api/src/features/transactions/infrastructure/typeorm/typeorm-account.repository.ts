import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AccountKind } from '@nestly/shared';
import { In, Repository } from 'typeorm';
import { AccountReader } from '../../application/ports/account.reader';
import { AccountWriter } from '../../application/ports/account.writer';
import { Account } from '../../domain/account';
import { toAccount, toAccountOrmEntity } from './account.mapper';
import { AccountOrmEntity } from './account.orm-entity';

@Injectable()
export class TypeormAccountRepository implements AccountReader, AccountWriter {
  constructor(
    @InjectRepository(AccountOrmEntity)
    private readonly repository: Repository<AccountOrmEntity>,
  ) {}

  async findByIds(ids: readonly string[]): Promise<Account[]> {
    const entities = await this.repository.findBy({ id: In([...ids]) });
    return entities.map(toAccount);
  }

  async findByPluggyIds(pluggyAccountIds: readonly string[]): Promise<Account[]> {
    const entities = await this.repository.findBy({ pluggyAccountId: In([...pluggyAccountIds]) });
    return entities.map(toAccount);
  }

  async findByKind(kind: AccountKind): Promise<Account[]> {
    const entities = await this.repository.findBy({ kind });
    return entities.map(toAccount);
  }

  async saveMany(accounts: readonly Account[]): Promise<void> {
    await this.repository.save(accounts.map(toAccountOrmEntity));
  }
}
