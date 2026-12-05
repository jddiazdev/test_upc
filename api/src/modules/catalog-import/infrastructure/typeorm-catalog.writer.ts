import { Injectable } from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';
import type { CatalogWriter } from '../domain/catalog-ports';
import type { NormalizedRow, WriteSummary } from '../domain/import-types';

interface IdRow {
  readonly id: number;
}

interface UpsertRow {
  readonly inserted: boolean;
}

interface TotalsRow {
  readonly categories: number;
  readonly subcategories: number;
  readonly products: number;
}

const INSERT_CATEGORY = `
  INSERT INTO categories (code) VALUES ($1)
  ON CONFLICT (code) DO NOTHING
  RETURNING id`;

const INSERT_SUBCATEGORY = `
  INSERT INTO subcategories (code, category_id)
  SELECT $2::varchar, c.id FROM categories c WHERE c.code = $1
  ON CONFLICT (category_id, code) DO NOTHING
  RETURNING id`;

const UPSERT_PRODUCT = `
  INSERT INTO products (
    source_id, upc_code, upc_description, subcategory_id,
    date_added, updated_date, added_by, modified_by
  )
  SELECT $1::int, $2::char(12), $3::text, s.id,
         $6::timestamptz, $7::timestamptz, $8::varchar, $9::varchar
  FROM subcategories s
  JOIN categories c ON c.id = s.category_id
  WHERE c.code = $4 AND s.code = $5
  ON CONFLICT (upc_code) DO UPDATE SET
    source_id = EXCLUDED.source_id,
    upc_description = EXCLUDED.upc_description,
    subcategory_id = EXCLUDED.subcategory_id,
    date_added = EXCLUDED.date_added,
    updated_date = EXCLUDED.updated_date,
    added_by = EXCLUDED.added_by,
    modified_by = EXCLUDED.modified_by
  WHERE products.updated_date < EXCLUDED.updated_date
  RETURNING (xmax = 0) AS inserted`;

const COUNT_TOTALS = `
  SELECT (SELECT count(*) FROM categories)::int AS categories,
         (SELECT count(*) FROM subcategories)::int AS subcategories,
         (SELECT count(*) FROM products)::int AS products`;

function uniqueValues(values: readonly string[]): string[] {
  return [...new Set(values)];
}

@Injectable()
export class TypeOrmCatalogWriter implements CatalogWriter {
  constructor(private readonly dataSource: DataSource) {}

  write(rows: readonly NormalizedRow[]): Promise<WriteSummary> {
    return this.dataSource.transaction(async (manager) => {
      const categoriesCreated = await this.insertCategories(manager, rows);
      const subcategoriesCreated = await this.insertSubcategories(
        manager,
        rows,
      );
      const products = await this.upsertProducts(manager, rows);
      const [totals] = await manager.query<TotalsRow[]>(COUNT_TOTALS);
      return {
        categoriesCreated,
        subcategoriesCreated,
        productsInserted: products.inserted,
        productsUpdated: products.updated,
        productsUnchanged: rows.length - products.inserted - products.updated,
        totalCategories: totals?.categories ?? 0,
        totalSubcategories: totals?.subcategories ?? 0,
        totalProducts: totals?.products ?? 0,
      };
    });
  }

  private async insertCategories(
    manager: EntityManager,
    rows: readonly NormalizedRow[],
  ): Promise<number> {
    let created = 0;
    for (const code of uniqueValues(rows.map((row) => row.categoryCode))) {
      const inserted = await manager.query<IdRow[]>(INSERT_CATEGORY, [code]);
      created += inserted.length;
    }
    return created;
  }

  private async insertSubcategories(
    manager: EntityManager,
    rows: readonly NormalizedRow[],
  ): Promise<number> {
    const pairs = uniqueValues(
      rows.map((row) => `${row.categoryCode}|${row.subCategoryCode}`),
    );
    let created = 0;
    for (const pair of pairs) {
      const [categoryCode, subCategoryCode] = pair.split('|');
      const inserted = await manager.query<IdRow[]>(INSERT_SUBCATEGORY, [
        categoryCode,
        subCategoryCode,
      ]);
      created += inserted.length;
    }
    return created;
  }

  private async upsertProducts(
    manager: EntityManager,
    rows: readonly NormalizedRow[],
  ): Promise<{ inserted: number; updated: number }> {
    let inserted = 0;
    let updated = 0;
    for (const row of rows) {
      const result = await manager.query<UpsertRow[]>(UPSERT_PRODUCT, [
        row.sourceId,
        row.upcCode,
        row.upcDescription,
        row.categoryCode,
        row.subCategoryCode,
        row.dateAdded.toISOString(),
        row.updatedDate.toISOString(),
        row.addedBy,
        row.modifiedBy,
      ]);
      const outcome = result[0];
      if (outcome?.inserted) {
        inserted += 1;
      } else if (outcome) {
        updated += 1;
      }
    }
    return { inserted, updated };
  }
}
