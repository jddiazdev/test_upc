export interface SourceRecord {
  readonly line: number;
  readonly fields: readonly string[];
}

export interface NormalizedRow {
  readonly line: number;
  readonly sourceId: number | null;
  readonly upcCode: string;
  readonly upcDescription: string;
  readonly categoryCode: string;
  readonly subCategoryCode: string;
  readonly dateAdded: Date;
  readonly updatedDate: Date;
  readonly addedBy: string;
  readonly modifiedBy: string;
}

export type RejectionReason =
  | 'malformed_row'
  | 'missing_upc'
  | 'invalid_upc'
  | 'missing_category'
  | 'missing_subcategory'
  | 'invalid_date'
  | 'subcategory_belongs_to_other_category';

export interface RejectedRow {
  readonly line: number;
  readonly reason: RejectionReason;
  readonly detail: string;
  readonly fields: readonly string[];
}

export interface DuplicateResolution {
  readonly upcCode: string;
  readonly keptLine: number;
  readonly discardedLine: number;
}

export interface ImportPlan {
  readonly rows: NormalizedRow[];
  readonly rejected: RejectedRow[];
  readonly duplicates: DuplicateResolution[];
}

export interface WriteSummary {
  readonly categoriesCreated: number;
  readonly subcategoriesCreated: number;
  readonly productsInserted: number;
  readonly productsUpdated: number;
  readonly productsUnchanged: number;
  readonly totalCategories: number;
  readonly totalSubcategories: number;
  readonly totalProducts: number;
}

export interface ImportReport {
  readonly totalRecords: number;
  readonly acceptedRows: number;
  readonly rejected: RejectedRow[];
  readonly duplicates: DuplicateResolution[];
  readonly summary: WriteSummary;
}
