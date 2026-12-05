import {
  expectRecord,
  readArray,
  readNumber,
  readString,
} from "@/shared/decoders/primitives";
import { messages } from "@/shared/i18n/messages";

export interface RejectedRow {
  readonly line: number;
  readonly reason: string;
  readonly detail: string;
}

export interface ImportSummary {
  readonly categoriesCreated: number;
  readonly subcategoriesCreated: number;
  readonly productsInserted: number;
  readonly productsUpdated: number;
  readonly productsUnchanged: number;
  readonly totalCategories: number;
  readonly totalSubcategories: number;
  readonly totalProducts: number;
}

export interface ImportReport {
  readonly totalRecords: number;
  readonly acceptedRows: number;
  readonly rejected: RejectedRow[];
  readonly duplicatesResolved: number;
  readonly summary: ImportSummary;
}

function decodeRejected(data: unknown): RejectedRow {
  const record = expectRecord(data, "la fila rechazada");
  return {
    line: readNumber(record, "line"),
    reason: readString(record, "reason"),
    detail: readString(record, "detail"),
  };
}

function decodeSummary(data: unknown): ImportSummary {
  const record = expectRecord(data, "el resumen de la importación");
  return {
    categoriesCreated: readNumber(record, "categoriesCreated"),
    subcategoriesCreated: readNumber(record, "subcategoriesCreated"),
    productsInserted: readNumber(record, "productsInserted"),
    productsUpdated: readNumber(record, "productsUpdated"),
    productsUnchanged: readNumber(record, "productsUnchanged"),
    totalCategories: readNumber(record, "totalCategories"),
    totalSubcategories: readNumber(record, "totalSubcategories"),
    totalProducts: readNumber(record, "totalProducts"),
  };
}

export function decodeImportReport(data: unknown): ImportReport {
  const record = expectRecord(data, "el reporte de importación");
  return {
    totalRecords: readNumber(record, "totalRecords"),
    acceptedRows: readNumber(record, "acceptedRows"),
    rejected: readArray(record, "rejected").map((item: unknown) => decodeRejected(item)),
    duplicatesResolved: readArray(record, "duplicates").length,
    summary: decodeSummary(record["summary"]),
  };
}

type ReasonKey = keyof typeof messages.import.rejectionReasons;

function isReasonKey(reason: string): reason is ReasonKey {
  return reason in messages.import.rejectionReasons;
}

export function describeRejectionReason(reason: string): string {
  return isReasonKey(reason)
    ? messages.import.rejectionReasons[reason]
    : messages.import.rejectionReasons.unknown;
}
