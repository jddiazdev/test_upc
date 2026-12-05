import { Inject, Injectable } from '@nestjs/common';
import {
  CATALOG_QUERY,
  type CatalogQuery,
  type CategoryView,
} from '../domain/catalog.query';

@Injectable()
export class ListCategoriesUseCase {
  constructor(@Inject(CATALOG_QUERY) private readonly catalog: CatalogQuery) {}

  execute(): Promise<CategoryView[]> {
    return this.catalog.listCategories();
  }
}
