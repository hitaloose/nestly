import { Module, OnApplicationBootstrap } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CLOCK } from '../../shared/domain/clock';
import { SystemClock } from '../../shared/infrastructure/clock/system-clock';
import { ArchiveCategoryUseCase } from './application/archive-category.use-case';
import { CreateCategoryUseCase } from './application/create-category.use-case';
import { GetActiveCategoryUseCase } from './application/get-active-category.use-case';
import { ListCategoriesUseCase } from './application/list-categories.use-case';
import { CATEGORY_READER } from './application/ports/category.reader';
import { CATEGORY_WRITER } from './application/ports/category.writer';
import { SeedDefaultCategoriesUseCase } from './application/seed-default-categories.use-case';
import { UnarchiveCategoryUseCase } from './application/unarchive-category.use-case';
import { UpdateCategoryUseCase } from './application/update-category.use-case';
import { CategoryOrmEntity } from './infrastructure/typeorm/category.orm-entity';
import { TypeormCategoryRepository } from './infrastructure/typeorm/typeorm-category.repository';
import { CategoriesController } from './presentation/categories.controller';
import { CategoryArchivingController } from './presentation/category-archiving.controller';

@Module({
  imports: [TypeOrmModule.forFeature([CategoryOrmEntity])],
  controllers: [CategoriesController, CategoryArchivingController],
  providers: [
    TypeormCategoryRepository,
    { provide: CATEGORY_READER, useExisting: TypeormCategoryRepository },
    { provide: CATEGORY_WRITER, useExisting: TypeormCategoryRepository },
    { provide: CLOCK, useClass: SystemClock },
    ListCategoriesUseCase,
    GetActiveCategoryUseCase,
    CreateCategoryUseCase,
    UpdateCategoryUseCase,
    ArchiveCategoryUseCase,
    UnarchiveCategoryUseCase,
    SeedDefaultCategoriesUseCase,
  ],
  exports: [ListCategoriesUseCase, GetActiveCategoryUseCase],
})
export class CategoriesModule implements OnApplicationBootstrap {
  constructor(private readonly seedDefaultCategories: SeedDefaultCategoriesUseCase) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.seedDefaultCategories.execute();
  }
}
