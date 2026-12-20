import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryLimitReader } from '../../application/ports/category-limit.reader';
import { CategoryLimitWriter } from '../../application/ports/category-limit.writer';
import { CategoryLimit } from '../../domain/category-limit';
import { toCategoryLimit, toCategoryLimitOrmEntity } from './category-limit.mapper';
import { CategoryLimitOrmEntity } from './category-limit.orm-entity';

@Injectable()
export class TypeormCategoryLimitRepository implements CategoryLimitReader, CategoryLimitWriter {
  constructor(
    @InjectRepository(CategoryLimitOrmEntity)
    private readonly repository: Repository<CategoryLimitOrmEntity>,
  ) {}

  async findAll(): Promise<CategoryLimit[]> {
    const entities = await this.repository.find();
    return entities.map(toCategoryLimit);
  }

  async save(limit: CategoryLimit): Promise<void> {
    await this.repository.upsert(toCategoryLimitOrmEntity(limit), ['categoryId', 'effectiveFrom']);
  }
}
