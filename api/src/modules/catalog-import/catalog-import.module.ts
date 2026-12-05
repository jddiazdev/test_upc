import { Module } from '@nestjs/common';
import { ImportCatalogFromTextUseCase } from './application/import-catalog-from-text.use-case';
import { ImportCatalogUseCase } from './application/import-catalog.use-case';
import {
  CATALOG_SOURCE,
  CATALOG_WRITER,
  CSV_TEXT_PARSER,
  IMPORT_REPORT_STORE,
} from './domain/catalog-ports';
import { CsvCatalogSource } from './infrastructure/csv-catalog.source';
import { CsvParseTextParser } from './infrastructure/csv-text.parser';
import { FileImportReportStore } from './infrastructure/file-import-report.store';
import { TypeOrmCatalogWriter } from './infrastructure/typeorm-catalog.writer';
import { CatalogImportController } from './presentation/catalog-import.controller';

@Module({
  controllers: [CatalogImportController],
  providers: [
    ImportCatalogUseCase,
    ImportCatalogFromTextUseCase,
    { provide: CATALOG_SOURCE, useClass: CsvCatalogSource },
    { provide: CSV_TEXT_PARSER, useClass: CsvParseTextParser },
    { provide: CATALOG_WRITER, useClass: TypeOrmCatalogWriter },
    { provide: IMPORT_REPORT_STORE, useClass: FileImportReportStore },
  ],
})
export class CatalogImportModule {}
