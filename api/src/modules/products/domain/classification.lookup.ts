import type { Classification } from './classification';

export type ClassificationResult =
  | { readonly kind: 'found'; readonly classification: Classification }
  | { readonly kind: 'category_not_found' }
  | { readonly kind: 'subcategory_not_in_category' };

export interface ClassificationLookup {
  find(
    categoryCode: string,
    subCategoryCode: string,
  ): Promise<ClassificationResult>;
}

export const CLASSIFICATION_LOOKUP = Symbol('CLASSIFICATION_LOOKUP');
