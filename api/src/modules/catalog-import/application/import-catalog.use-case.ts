import { Inject, Injectable } from '@nestjs/common';
import {
  CATALOG_SOURCE,
  CATALOG_WRITER,
  IMPORT_REPORT_STORE,
  type CatalogSource,
  type CatalogWriter,
  type ImportReportStore,
} from '../domain/catalog-ports';
import { buildImportPlan } from '../domain/build-import-plan';
import type { ImportReport } from '../domain/import-types';

@Injectable()
export class ImportCatalogUseCase {
  constructor(
    @Inject(CATALOG_SOURCE) private readonly source: CatalogSource,
    @Inject(CATALOG_WRITER) private readonly writer: CatalogWriter,
    @Inject(IMPORT_REPORT_STORE)
    private readonly reportStore: ImportReportStore,
  ) {}

  async execute(): Promise<ImportReport> {
    const records = await this.source.read();
    const plan = buildImportPlan(records);
    const summary = await this.writer.write(plan.rows);
    const report: ImportReport = {
      totalRecords: records.length,
      acceptedRows: plan.rows.length,
      rejected: plan.rejected,
      duplicates: plan.duplicates,
      summary,
    };
    await this.reportStore.save(report);
    return report;
  }
}
