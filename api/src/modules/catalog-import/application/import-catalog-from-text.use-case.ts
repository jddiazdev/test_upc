import { Inject, Injectable } from '@nestjs/common';
import {
  CATALOG_WRITER,
  CSV_TEXT_PARSER,
  type CatalogWriter,
  type CsvTextParser,
} from '../domain/catalog-ports';
import { InvalidCsvError } from '../domain/catalog-import.errors';
import { toSourceRecords } from '../domain/csv-records';
import type { ImportReport } from '../domain/import-types';
import { runImport } from './run-import';

@Injectable()
export class ImportCatalogFromTextUseCase {
  constructor(
    @Inject(CSV_TEXT_PARSER) private readonly parser: CsvTextParser,
    @Inject(CATALOG_WRITER) private readonly writer: CatalogWriter,
  ) {}

  async execute(content: unknown): Promise<ImportReport> {
    if (typeof content !== 'string' || content.trim() === '') {
      throw new InvalidCsvError('no se recibió contenido CSV.');
    }
    const records = toSourceRecords(this.parser.parse(content));
    return runImport(records, this.writer);
  }
}
