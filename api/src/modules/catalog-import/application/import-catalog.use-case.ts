import { Inject, Injectable } from '@nestjs/common';
import {
  CATALOG_SOURCE,
  CATALOG_WRITER,
  IMPORT_REPORT_STORE,
  type CatalogSource,
  type CatalogWriter,
  type ImportReportStore,
} from '../domain/catalog-ports';
import type { ImportReport } from '../domain/import-types';
import { runImport } from './run-import';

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
    const report = await runImport(records, this.writer);
    await this.reportStore.save(report);
    return report;
  }
}
