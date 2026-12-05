export const MAX_CSV_BYTES = 2 * 1024 * 1024;

export type CsvFileError = "notCsv" | "empty" | "tooLarge";

export interface CsvFileInfo {
  readonly name: string;
  readonly size: number;
}

export function validateCsvFile(file: CsvFileInfo): CsvFileError | null {
  if (!file.name.toLowerCase().endsWith(".csv")) {
    return "notCsv";
  }
  if (file.size === 0) {
    return "empty";
  }
  if (file.size > MAX_CSV_BYTES) {
    return "tooLarge";
  }
  return null;
}
