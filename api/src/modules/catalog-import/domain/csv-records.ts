import { InvalidCsvError } from './catalog-import.errors';
import type { SourceRecord } from './import-types';

export const EXPECTED_HEADER: readonly string[] = [
  'Id',
  'UpcDescription',
  'UpcCode',
  'CategoryCode',
  'SubCategoryCode',
  'DateAdded',
  'UpdatedDate',
  'AddedBy',
  'ModifiedBy',
];

function normalizeColumn(column: string): string {
  return column.trim().toLowerCase();
}

function hasExpectedHeader(header: readonly string[]): boolean {
  return (
    header.length === EXPECTED_HEADER.length &&
    EXPECTED_HEADER.every(
      (expected, index) =>
        normalizeColumn(expected) === normalizeColumn(header[index] ?? ''),
    )
  );
}

export function toSourceRecords(matrix: readonly string[][]): SourceRecord[] {
  const [header, ...rows] = matrix;
  if (!header) {
    throw new InvalidCsvError('el archivo está vacío.');
  }
  if (!hasExpectedHeader(header)) {
    throw new InvalidCsvError(
      `el encabezado debe ser: ${EXPECTED_HEADER.join(', ')}.`,
    );
  }
  return rows.map((fields, index) => ({ line: index + 2, fields }));
}
