import { repairUtcDate } from './date-repair';
import type { NormalizedRow, RejectedRow, SourceRecord } from './import-types';
import { repairUpcCode } from './upc-repair';

export type NormalizationResult =
  | { readonly kind: 'normalized'; readonly row: NormalizedRow }
  | { readonly kind: 'rejected'; readonly rejection: RejectedRow };

const EXPECTED_COLUMNS = 9;
const DEFAULT_ACTOR = 'import';

function reject(
  record: SourceRecord,
  reason: RejectedRow['reason'],
  detail: string,
): NormalizationResult {
  return {
    kind: 'rejected',
    rejection: { line: record.line, reason, detail, fields: record.fields },
  };
}

function alignColumns(fields: readonly string[]): string[] | null {
  if (fields.length < EXPECTED_COLUMNS) {
    return null;
  }
  const extraColumns = fields.length - EXPECTED_COLUMNS;
  const description = fields.slice(1, 2 + extraColumns).join(',');
  return [fields[0] ?? '', description, ...fields.slice(2 + extraColumns)];
}

function parseSourceId(raw: string): number | null {
  const parsed = Number(raw.trim());
  return Number.isInteger(parsed) && raw.trim() !== '' ? parsed : null;
}

function actorOrDefault(raw: string | undefined): string {
  const trimmed = (raw ?? '').trim();
  return trimmed === '' ? DEFAULT_ACTOR : trimmed;
}

export function normalizeRecord(record: SourceRecord): NormalizationResult {
  const aligned = alignColumns(record.fields);
  if (!aligned) {
    return reject(
      record,
      'malformed_row',
      `Se esperaban ${EXPECTED_COLUMNS} columnas y llegaron ${record.fields.length}.`,
    );
  }
  const [
    id = '',
    description = '',
    rawUpc = '',
    rawCategory = '',
    rawSubcategory = '',
    rawDateAdded = '',
    rawUpdatedDate = '',
    addedBy,
    modifiedBy,
  ] = aligned;

  if (rawUpc.trim() === '') {
    return reject(record, 'missing_upc', 'La fila no trae UpcCode.');
  }
  const upcCode = repairUpcCode(rawUpc);
  if (upcCode === null) {
    return reject(
      record,
      'invalid_upc',
      `El UpcCode "${rawUpc}" no se puede convertir a 12 dígitos.`,
    );
  }
  const categoryCode = rawCategory.trim().toUpperCase();
  if (categoryCode === '') {
    return reject(record, 'missing_category', 'La fila no trae CategoryCode.');
  }
  const subCategoryCode = rawSubcategory.trim().toUpperCase();
  if (subCategoryCode === '') {
    return reject(
      record,
      'missing_subcategory',
      'La fila no trae SubCategoryCode.',
    );
  }
  const dateAdded = repairUtcDate(rawDateAdded);
  if (dateAdded === null) {
    return reject(
      record,
      'invalid_date',
      `DateAdded inválida: "${rawDateAdded}".`,
    );
  }
  const updatedDate = repairUtcDate(rawUpdatedDate);
  if (updatedDate === null) {
    return reject(
      record,
      'invalid_date',
      `UpdatedDate inválida: "${rawUpdatedDate}".`,
    );
  }
  return {
    kind: 'normalized',
    row: {
      line: record.line,
      sourceId: parseSourceId(id),
      upcCode,
      upcDescription: description.trim(),
      categoryCode,
      subCategoryCode,
      dateAdded,
      updatedDate,
      addedBy: actorOrDefault(addedBy),
      modifiedBy: actorOrDefault(modifiedBy),
    },
  };
}
