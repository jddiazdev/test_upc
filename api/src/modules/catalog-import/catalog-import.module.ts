import { Module } from '@nestjs/common';
import { ImportCatalogUseCase } from './application/import-catalog.use-case';
import {
  CATALOG_SOURCE,
  CATALOG_WRITER,
  IMPORT_REPORT_STORE,
} from './domain/catalog-ports';
import { CsvCatalogSource } from './infrastructure/csv-catalog.source';
import { FileImportReportStore } from './infrastructure/file-import-report.store';
import { TypeOrmCatalogWriter } from './infrastructure/typeorm-catalog.writer';

@Module({
  providers: [
    ImportCatalogUseCase,
    { provide: CATALOG_SOURCE, useClass: CsvCatalogSource },
    { provide: CATALOG_WRITER, useClass: TypeOrmCatalogWriter },
    { provide: IMPORT_REPORT_STORE, useClass: FileImportReportStore },
  ],
})
export class CatalogImportModule {}
