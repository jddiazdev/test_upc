import type { Product } from './product';

export interface ProductSearch {
  readonly page: number;
  readonly pageSize: number;
  readonly search: string | undefined;
}

export interface ProductPage {
  readonly items: Product[];
  readonly total: number;
}

export interface ProductRepository {
  findById(id: number): Promise<Product | null>;
  existsByUpcCode(
    upcCode: string,
    excludeId: number | undefined,
  ): Promise<boolean>;
  search(criteria: ProductSearch): Promise<ProductPage>;
  save(product: Product): Promise<Product>;
  delete(id: number): Promise<boolean>;
}

export const PRODUCT_REPOSITORY = Symbol('PRODUCT_REPOSITORY');
