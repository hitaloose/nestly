import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryReader } from '../../application/ports/category.reader';
import { CategoryWriter } from '../../application/ports/category.writer';
import { Category } from '../../domain/category';
import { toCategory, toCategoryOrmEntity } from './category.mapper';
import { CategoryOrmEntity } from './category.orm-entity';

@Injectable()
export class TypeormCategoryRepository implements CategoryReader, CategoryWriter {
  constructor(
    @InjectRepository(CategoryOrmEntity)
    private readonly repository: Repository<CategoryOrmEntity>,
  ) {}

  async findAll(): Promise<Category[]> {
    const entities = await this.repository.find();
    return entities.map(toCategory);
  }

  async findById(id: string): Promise<Category | null> {
    const entity = await this.repository.findOneBy({ id });
    return entity ? toCategory(entity) : null;
  }

  async findByNormalizedName(normalizedName: string): Promise<Category | null> {
    const entity = await this.repository.findOneBy({ normalizedName });
    return entity ? toCategory(entity) : null;
  }

  async hasAny(): Promise<boolean> {
    return this.repository.exists();
  }

  async save(category: Category): Promise<void> {
    await this.repository.save(toCategoryOrmEntity(category));
  }

  async saveMany(categories: readonly Category[]): Promise<void> {
    await this.repository.save(categories.map(toCategoryOrmEntity));
  }
}
