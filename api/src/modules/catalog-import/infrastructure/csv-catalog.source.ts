import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { parse } from 'csv-parse/sync';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Env } from '../../../shared/infrastructure/config/env';
import type { CatalogSource } from '../domain/catalog-ports';
import type { SourceRecord } from '../domain/import-types';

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
export class CsvCatalogSource implements CatalogSource {
  constructor(private readonly config: ConfigService<Env, true>) {}

  async read(): Promise<SourceRecord[]> {
    const path = resolve(this.config.get('CSV_PATH', { infer: true }));
    const content = await readFile(path, 'utf8');
    const parsed: unknown = parse(content, {
      bom: true,
      relax_column_count: true,
      skip_empty_lines: true,
    });
    if (!isStringMatrix(parsed)) {
      throw new Error(`El archivo ${path} no tiene un formato CSV válido.`);
    }
    const [, ...dataRows] = parsed;
    return dataRows.map((fields, index) => ({ line: index + 2, fields }));
  }
}
