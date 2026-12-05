import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../../app.module';
import { ProvisionDefaultUsersUseCase } from '../../auth/application/provision-default-users.use-case';
import { ImportCatalogUseCase } from '../application/import-catalog.use-case';
import type { ImportReport } from '../domain/import-types';

function printReport(report: ImportReport, users: readonly string[]): void {
  const { summary } = report;
  const lines = [
    '',
    'Carga inicial finalizada',
    '------------------------',
    `Filas leídas del CSV:          ${report.totalRecords}`,
    `Filas aceptadas:               ${report.acceptedRows}`,
    `Duplicados resueltos:          ${report.duplicates.length}`,
    `Filas rechazadas:              ${report.rejected.length}`,
    '',
    `Categorías nuevas:             ${summary.categoriesCreated}`,
    `Subcategorías nuevas:          ${summary.subcategoriesCreated}`,
    `Productos insertados:          ${summary.productsInserted}`,
    `Productos actualizados:        ${summary.productsUpdated}`,
    `Productos sin cambios:         ${summary.productsUnchanged}`,
    '',
    `Total en BD -> categorías: ${summary.totalCategories}, subcategorías: ${summary.totalSubcategories}, productos: ${summary.totalProducts}`,
    `Usuarios listos: ${users.join(', ')}`,
    'Detalle de filas no cargadas: import-report.json',
    '',
  ];
  process.stdout.write(lines.join('\n'));
}

async function run(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });
  try {
    const report = await app.get(ImportCatalogUseCase).execute();
    const users = await app
      .get(ProvisionDefaultUsersUseCase, { strict: false })
      .execute();
    printReport(report, users);
  } finally {
    await app.close();
  }
}

run().catch((error: unknown) => {
  process.stderr.write(`La carga inicial falló: ${String(error)}\n`);
  process.exitCode = 1;
});
