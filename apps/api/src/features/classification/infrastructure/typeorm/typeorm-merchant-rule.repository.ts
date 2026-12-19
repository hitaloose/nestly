import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import {
  CategoryRuleCount,
  MerchantRuleReader,
} from '../../application/ports/merchant-rule.reader';
import { MerchantRuleWriter } from '../../application/ports/merchant-rule.writer';
import { MerchantRule } from '../../domain/merchant-rule';
import { toMerchantRule, toMerchantRuleOrmEntity } from './merchant-rule.mapper';
import { MerchantRuleOrmEntity } from './merchant-rule.orm-entity';

interface CategoryCountRow {
  categoryId: string;
  count: string;
}

@Injectable()
export class TypeormMerchantRuleRepository implements MerchantRuleReader, MerchantRuleWriter {
  constructor(
    @InjectRepository(MerchantRuleOrmEntity)
    private readonly repository: Repository<MerchantRuleOrmEntity>,
  ) {}

  async findByMerchantKeys(merchantKeys: readonly string[]): Promise<MerchantRule[]> {
    const entities = await this.repository.findBy({ merchantKey: In([...merchantKeys]) });
    return entities.map(toMerchantRule);
  }

  async countByCategory(): Promise<CategoryRuleCount[]> {
    const rows = await this.repository
      .createQueryBuilder('rule')
      .select('rule.category_id', 'categoryId')
      .addSelect('COUNT(*)', 'count')
      .groupBy('rule.category_id')
      .getRawMany<CategoryCountRow>();
    // Postgres returns COUNT as a bigint string.
    return rows.map((row) => ({ categoryId: row.categoryId, count: Number(row.count) }));
  }

  async save(rule: MerchantRule): Promise<void> {
    await this.repository.save(toMerchantRuleOrmEntity(rule));
  }
}
