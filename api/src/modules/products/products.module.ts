import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoryOrmEntity } from '../catalog/infrastructure/category.orm-entity';
import { SubcategoryOrmEntity } from '../catalog/infrastructure/subcategory.orm-entity';
import { CheckUpcExistsUseCase } from './application/check-upc-exists.use-case';
import { CreateProductUseCase } from './application/create-product.use-case';
import { DeleteProductUseCase } from './application/delete-product.use-case';
import { GetProductUseCase } from './application/get-product.use-case';
import { ListProductsUseCase } from './application/list-products.use-case';
import { UpdateProductUseCase } from './application/update-product.use-case';
import { CLASSIFICATION_LOOKUP } from './domain/classification.lookup';
import { PRODUCT_REPOSITORY } from './domain/product.repository';
import { ProductOrmEntity } from './infrastructure/product.orm-entity';
import { TypeOrmClassificationLookup } from './infrastructure/typeorm-classification.lookup';
import { TypeOrmProductRepository } from './infrastructure/typeorm-product.repository';
import { ProductsController } from './presentation/products.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductOrmEntity,
      CategoryOrmEntity,
      SubcategoryOrmEntity,
    ]),
  ],
  controllers: [ProductsController],
  providers: [
    ListProductsUseCase,
    GetProductUseCase,
    CreateProductUseCase,
    UpdateProductUseCase,
    DeleteProductUseCase,
    CheckUpcExistsUseCase,
    { provide: PRODUCT_REPOSITORY, useClass: TypeOrmProductRepository },
    { provide: CLASSIFICATION_LOOKUP, useClass: TypeOrmClassificationLookup },
  ],
})
export class ProductsModule {}
