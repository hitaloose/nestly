import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { CategoryResponse } from '@nestly/shared';
import { CreateCategoryUseCase } from '../application/create-category.use-case';
import { ListCategoriesUseCase } from '../application/list-categories.use-case';
import { UpdateCategoryUseCase } from '../application/update-category.use-case';
import { toCategoryResponse } from './category.presenter';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Controller('categories')
export class CategoriesController {
  constructor(
    private readonly listCategories: ListCategoriesUseCase,
    private readonly createCategory: CreateCategoryUseCase,
    private readonly updateCategory: UpdateCategoryUseCase,
  ) {}

  @Get()
  async list(): Promise<CategoryResponse[]> {
    const categories = await this.listCategories.execute();
    return categories.map(toCategoryResponse);
  }

  @Post()
  async create(@Body() body: CreateCategoryDto): Promise<CategoryResponse> {
    return toCategoryResponse(await this.createCategory.execute(body));
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateCategoryDto,
  ): Promise<CategoryResponse> {
    return toCategoryResponse(await this.updateCategory.execute({ id, ...body }));
  }
}
