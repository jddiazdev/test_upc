import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryOrmEntity } from '../../catalog/infrastructure/category.orm-entity';
import { SubcategoryOrmEntity } from '../../catalog/infrastructure/subcategory.orm-entity';
import type {
  ClassificationLookup,
  ClassificationResult,
} from '../domain/classification.lookup';

@Injectable()
export class TypeOrmClassificationLookup implements ClassificationLookup {
  constructor(
    @InjectRepository(CategoryOrmEntity)
    private readonly categories: Repository<CategoryOrmEntity>,
    @InjectRepository(SubcategoryOrmEntity)
    private readonly subcategories: Repository<SubcategoryOrmEntity>,
  ) {}

  async find(
    categoryCode: string,
    subCategoryCode: string,
  ): Promise<ClassificationResult> {
    const category = await this.categories.findOne({
      where: { code: categoryCode },
    });
    if (!category) {
      return { kind: 'category_not_found' };
    }
    const subcategory = await this.subcategories.findOne({
      where: { categoryId: category.id, code: subCategoryCode },
    });
    if (!subcategory) {
      return { kind: 'subcategory_not_in_category' };
    }
    return {
      kind: 'found',
      classification: {
        subcategoryId: subcategory.id,
        categoryCode: category.code,
        subCategoryCode: subcategory.code,
      },
    };
  }
}
