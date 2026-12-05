import type { CatalogWriter } from '../domain/catalog-ports';
import { buildImportPlan } from '../domain/build-import-plan';
import type { ImportReport, SourceRecord } from '../domain/import-types';

export async function runImport(
  records: readonly SourceRecord[],
  writer: CatalogWriter,
): Promise<ImportReport> {
  const plan = buildImportPlan(records);
  const summary = await writer.write(plan.rows);
  return {
    totalRecords: records.length,
    acceptedRows: plan.rows.length,
    rejected: plan.rejected,
    duplicates: plan.duplicates,
    summary,
  };
}
