import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ListCategoriesUseCase } from './application/list-categories.use-case';
import { ListSubcategoriesUseCase } from './application/list-subcategories.use-case';
import { CATALOG_QUERY } from './domain/catalog.query';
import { CategoryOrmEntity } from './infrastructure/category.orm-entity';
import { SubcategoryOrmEntity } from './infrastructure/subcategory.orm-entity';
import { TypeOrmCatalogQuery } from './infrastructure/typeorm-catalog.query';
import { CatalogController } from './presentation/catalog.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([CategoryOrmEntity, SubcategoryOrmEntity]),
  ],
  controllers: [CatalogController],
  providers: [
    ListCategoriesUseCase,
    ListSubcategoriesUseCase,
    { provide: CATALOG_QUERY, useClass: TypeOrmCatalogQuery },
  ],
})
export class CatalogModule {}
