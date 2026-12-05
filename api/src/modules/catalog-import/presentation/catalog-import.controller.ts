import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { Roles } from '../../auth/presentation/roles.decorator';
import { ImportCatalogFromTextUseCase } from '../application/import-catalog-from-text.use-case';
import type { ImportReport } from '../domain/import-types';

@Controller('catalog-import')
export class CatalogImportController {
  constructor(private readonly importFromText: ImportCatalogFromTextUseCase) {}

  @Roles('admin')
  @Post()
  @HttpCode(200)
  import(@Body() content: unknown): Promise<ImportReport> {
    return this.importFromText.execute(content);
  }
}
