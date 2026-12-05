import { formatUtc } from '../../../shared/domain/utc-date';
import type { Product } from '../domain/product';

export interface ProductView {
  readonly id: number;
  readonly upcCode: string;
  readonly upcDescription: string;
  readonly categoryCode: string;
  readonly subCategoryCode: string;
  readonly dateAdded: string;
  readonly updatedDate: string;
  readonly addedBy: string;
  readonly modifiedBy: string;
}

export interface ProductPageView {
  readonly items: ProductView[];
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
}

export function toProductView(product: Product): ProductView {
  if (product.id === null) {
    throw new Error('Un producto sin persistir no puede convertirse en vista.');
  }
  return {
    id: product.id,
    upcCode: product.upcCode.value,
    upcDescription: product.upcDescription,
    categoryCode: product.classification.categoryCode,
    subCategoryCode: product.classification.subCategoryCode,
    dateAdded: formatUtc(product.dateAdded),
    updatedDate: formatUtc(product.updatedDate),
    addedBy: product.addedBy,
    modifiedBy: product.modifiedBy,
  };
}
