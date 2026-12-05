import { Inject, Injectable } from '@nestjs/common';
import { CategoryNotFoundError } from '../../../shared/domain/category-not-found.error';
import {
  CATALOG_QUERY,
  type CatalogQuery,
  type SubcategoryView,
} from '../domain/catalog.query';

@Injectable()
export class ListSubcategoriesUseCase {
  constructor(@Inject(CATALOG_QUERY) private readonly catalog: CatalogQuery) {}

  async execute(categoryCode: string): Promise<SubcategoryView[]> {
    const result = await this.catalog.listSubcategories(
      categoryCode.trim().toUpperCase(),
    );
    switch (result.kind) {
      case 'found':
        return result.subcategories;
      case 'category_not_found':
        throw new CategoryNotFoundError(categoryCode);
    }
  }
}
