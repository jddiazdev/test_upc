import { CategoryNotFoundError } from '../../../shared/domain/category-not-found.error';
import type { Classification } from '../domain/classification';
import type { ClassificationLookup } from '../domain/classification.lookup';
import { SubcategoryNotInCategoryError } from '../domain/product.errors';

export async function resolveClassification(
  lookup: ClassificationLookup,
  categoryCode: string,
  subCategoryCode: string,
): Promise<Classification> {
  const normalizedCategory = categoryCode.trim().toUpperCase();
  const normalizedSubcategory = subCategoryCode.trim().toUpperCase();
  const result = await lookup.find(normalizedCategory, normalizedSubcategory);
  switch (result.kind) {
    case 'found':
      return result.classification;
    case 'category_not_found':
      throw new CategoryNotFoundError(normalizedCategory);
    case 'subcategory_not_in_category':
      throw new SubcategoryNotInCategoryError(
        normalizedCategory,
        normalizedSubcategory,
      );
  }
}
