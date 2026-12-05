import { Inject, Injectable } from '@nestjs/common';
import {
  PRODUCT_REPOSITORY,
  type ProductRepository,
} from '../domain/product.repository';
import { toProductView, type ProductPageView } from './product.view';

export interface ListProductsQuery {
  readonly page: number;
  readonly pageSize: number;
  readonly search: string | undefined;
}

@Injectable()
export class ListProductsUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepository,
  ) {}

  async execute(query: ListProductsQuery): Promise<ProductPageView> {
    const search = query.search?.trim();
    const result = await this.products.search({
      page: query.page,
      pageSize: query.pageSize,
      search: search ? search : undefined,
    });
    return {
      items: result.items.map(toProductView),
      total: result.total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }
}
