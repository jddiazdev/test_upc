import { UserOrmEntity } from '../../../modules/auth/infrastructure/user.orm-entity';
import { CategoryOrmEntity } from '../../../modules/catalog/infrastructure/category.orm-entity';
import { SubcategoryOrmEntity } from '../../../modules/catalog/infrastructure/subcategory.orm-entity';
import { ProductOrmEntity } from '../../../modules/products/infrastructure/product.orm-entity';

export const ORM_ENTITIES = [
  CategoryOrmEntity,
  SubcategoryOrmEntity,
  ProductOrmEntity,
  UserOrmEntity,
];
