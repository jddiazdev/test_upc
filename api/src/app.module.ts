import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { CatalogImportModule } from './modules/catalog-import/catalog-import.module';
import { CatalogModule } from './modules/catalog/catalog.module';
import { HealthModule } from './modules/health/health.module';
import { ProductsModule } from './modules/products/products.module';
import { validateEnv } from './shared/infrastructure/config/env';
import { DatabaseModule } from './shared/infrastructure/database/database.module';
import { SharedModule } from './shared/shared.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    SharedModule,
    DatabaseModule,
    AuthModule,
    CatalogModule,
    ProductsModule,
    CatalogImportModule,
    HealthModule,
  ],
})
export class AppModule {}
