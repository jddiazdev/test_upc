import { Injectable } from '@nestjs/common';
import { parse } from 'csv-parse/sync';
import { InvalidCsvError } from '../domain/catalog-import.errors';
import type { CsvTextParser } from '../domain/catalog-ports';

function isStringMatrix(value: unknown): value is string[][] {
  return (
    Array.isArray(value) &&
    value.every(
      (row) =>
        Array.isArray(row) && row.every((cell) => typeof cell === 'string'),
    )
  );
}

@Injectable()
export class CsvParseTextParser implements CsvTextParser {
  parse(text: string): string[][] {
    try {
      const parsed: unknown = parse(text, {
        bom: true,
        relax_column_count: true,
        skip_empty_lines: true,
      });
      if (!isStringMatrix(parsed)) {
        throw new InvalidCsvError('el formato no se pudo leer.');
      }
      return parsed;
    } catch (error: unknown) {
      if (error instanceof InvalidCsvError) {
        throw error;
      }
      throw new InvalidCsvError('el formato no se pudo leer.');
    }
  }
}
