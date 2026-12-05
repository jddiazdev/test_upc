import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Env } from '../../../shared/infrastructure/config/env';
import {
  CSV_TEXT_PARSER,
  type CatalogSource,
  type CsvTextParser,
} from '../domain/catalog-ports';
import { toSourceRecords } from '../domain/csv-records';
import type { SourceRecord } from '../domain/import-types';

@Injectable()
export class CsvCatalogSource implements CatalogSource {
  constructor(
    private readonly config: ConfigService<Env, true>,
    @Inject(CSV_TEXT_PARSER) private readonly parser: CsvTextParser,
  ) {}

  async read(): Promise<SourceRecord[]> {
    const path = resolve(this.config.get('CSV_PATH', { infer: true }));
    const content = await readFile(path, 'utf8');
    return toSourceRecords(this.parser.parse(content));
  }
}
