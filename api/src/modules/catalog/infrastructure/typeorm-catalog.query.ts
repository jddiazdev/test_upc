import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type {
  CatalogQuery,
  CategoryView,
  SubcategoriesResult,
} from '../domain/catalog.query';
import { CategoryOrmEntity } from './category.orm-entity';
import { SubcategoryOrmEntity } from './subcategory.orm-entity';

@Injectable()
export class TypeOrmCatalogQuery implements CatalogQuery {
  constructor(
    @InjectRepository(CategoryOrmEntity)
    private readonly categories: Repository<CategoryOrmEntity>,
    @InjectRepository(SubcategoryOrmEntity)
    private readonly subcategories: Repository<SubcategoryOrmEntity>,
  ) {}

  async listCategories(): Promise<CategoryView[]> {
    const rows = await this.categories.find({ order: { code: 'ASC' } });
    return rows.map((row) => ({ code: row.code }));
  }

  async listSubcategories(categoryCode: string): Promise<SubcategoriesResult> {
    const category = await this.categories.findOne({
      where: { code: categoryCode },
    });
    if (!category) {
      return { kind: 'category_not_found' };
    }
    const rows = await this.subcategories.find({
      where: { categoryId: category.id },
      order: { code: 'ASC' },
    });
    return {
      kind: 'found',
      subcategories: rows.map((row) => ({
        code: row.code,
        categoryCode: category.code,
      })),
    };
  }
}
