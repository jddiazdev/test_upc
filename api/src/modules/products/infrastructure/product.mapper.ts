import { Product } from '../domain/product';
import { UpcCode } from '../domain/upc-code';
import { ProductOrmEntity } from './product.orm-entity';

export function toDomainProduct(entity: ProductOrmEntity): Product {
  return Product.restore({
    id: entity.id,
    sourceId: entity.sourceId,
    upcCode: UpcCode.create(entity.upcCode),
    upcDescription: entity.upcDescription,
    classification: {
      subcategoryId: entity.subcategoryId,
      categoryCode: entity.subcategory.category.code,
      subCategoryCode: entity.subcategory.code,
    },
    dateAdded: entity.dateAdded,
    updatedDate: entity.updatedDate,
    addedBy: entity.addedBy,
    modifiedBy: entity.modifiedBy,
  });
}

export function toOrmProduct(product: Product): ProductOrmEntity {
  const entity = new ProductOrmEntity();
  if (product.id !== null) {
    entity.id = product.id;
  }
  entity.sourceId = product.sourceId;
  entity.upcCode = product.upcCode.value;
  entity.upcDescription = product.upcDescription;
  entity.subcategoryId = product.classification.subcategoryId;
  entity.dateAdded = product.dateAdded;
  entity.updatedDate = product.updatedDate;
  entity.addedBy = product.addedBy;
  entity.modifiedBy = product.modifiedBy;
  return entity;
}
