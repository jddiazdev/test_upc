import { Controller, Get, Param } from '@nestjs/common';
import type { CategoryView, SubcategoryView } from '../domain/catalog.query';
import { ListCategoriesUseCase } from '../application/list-categories.use-case';
import { ListSubcategoriesUseCase } from '../application/list-subcategories.use-case';

@Controller('categories')
export class CatalogController {
  constructor(
    private readonly listCategories: ListCategoriesUseCase,
    private readonly listSubcategories: ListSubcategoriesUseCase,
  ) {}

  @Get()
  categories(): Promise<CategoryView[]> {
    return this.listCategories.execute();
  }

  @Get(':categoryCode/subcategories')
  subcategories(
    @Param('categoryCode') categoryCode: string,
  ): Promise<SubcategoryView[]> {
    return this.listSubcategories.execute(categoryCode);
  }
}
