import type {
  ImportReport,
  NormalizedRow,
  SourceRecord,
  WriteSummary,
} from './import-types';

export interface CatalogSource {
  read(): Promise<SourceRecord[]>;
}

export interface CsvTextParser {
  parse(text: string): string[][];
}

export interface CatalogWriter {
  write(rows: readonly NormalizedRow[]): Promise<WriteSummary>;
}

export interface ImportReportStore {
  save(report: ImportReport): Promise<void>;
}

export const CATALOG_SOURCE = Symbol('CATALOG_SOURCE');
export const CATALOG_WRITER = Symbol('CATALOG_WRITER');
export const CSV_TEXT_PARSER = Symbol('CSV_TEXT_PARSER');
export const IMPORT_REPORT_STORE = Symbol('IMPORT_REPORT_STORE');
