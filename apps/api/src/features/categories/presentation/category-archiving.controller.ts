import { Controller, HttpCode, HttpStatus, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { CategoryResponse } from '@nestly/shared';
import { ArchiveCategoryUseCase } from '../application/archive-category.use-case';
import { UnarchiveCategoryUseCase } from '../application/unarchive-category.use-case';
import { toCategoryResponse } from './category.presenter';

@Controller('categories/:id')
export class CategoryArchivingController {
  constructor(
    private readonly archiveCategory: ArchiveCategoryUseCase,
    private readonly unarchiveCategory: UnarchiveCategoryUseCase,
  ) {}

  @Post('archive')
  @HttpCode(HttpStatus.OK)
  async archive(@Param('id', ParseUUIDPipe) id: string): Promise<CategoryResponse> {
    return toCategoryResponse(await this.archiveCategory.execute(id));
  }

  @Post('unarchive')
  @HttpCode(HttpStatus.OK)
  async unarchive(@Param('id', ParseUUIDPipe) id: string): Promise<CategoryResponse> {
    return toCategoryResponse(await this.unarchiveCategory.execute(id));
  }
}
