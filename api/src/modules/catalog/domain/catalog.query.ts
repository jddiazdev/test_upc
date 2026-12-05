export interface CategoryView {
  readonly code: string;
}

export interface SubcategoryView {
  readonly code: string;
  readonly categoryCode: string;
}

export type SubcategoriesResult =
  | { readonly kind: 'found'; readonly subcategories: SubcategoryView[] }
  | { readonly kind: 'category_not_found' };

export interface CatalogQuery {
  listCategories(): Promise<CategoryView[]>;
  listSubcategories(categoryCode: string): Promise<SubcategoriesResult>;
}

export const CATALOG_QUERY = Symbol('CATALOG_QUERY');
