import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Env } from '../../../shared/infrastructure/config/env';
import type { ImportReportStore } from '../domain/catalog-ports';
import type { ImportReport } from '../domain/import-types';

@Injectable()
export class FileImportReportStore implements ImportReportStore {
  constructor(private readonly config: ConfigService<Env, true>) {}

  async save(report: ImportReport): Promise<void> {
    const path = resolve(
      this.config.get('IMPORT_REPORT_PATH', { infer: true }),
    );
    await writeFile(path, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  }
}
