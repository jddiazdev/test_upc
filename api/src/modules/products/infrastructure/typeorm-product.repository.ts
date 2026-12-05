import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import type { Product } from '../domain/product';
import { UpcAlreadyExistsError } from '../domain/product.errors';
import type {
  ProductPage,
  ProductRepository,
  ProductSearch,
} from '../domain/product.repository';
import { toDomainProduct, toOrmProduct } from './product.mapper';
import { ProductOrmEntity } from './product.orm-entity';
import { isUniqueViolation } from './unique-violation';

function escapeLikePattern(term: string): string {
  return term.replace(/[\\%_]/g, '\\$&');
}

@Injectable()
export class TypeOrmProductRepository implements ProductRepository {
  constructor(
    @InjectRepository(ProductOrmEntity)
    private readonly products: Repository<ProductOrmEntity>,
  ) {}

  async findById(id: number): Promise<Product | null> {
    const entity = await this.products.findOne({ where: { id } });
    return entity ? toDomainProduct(entity) : null;
  }

  existsByUpcCode(
    upcCode: string,
    excludeId: number | undefined,
  ): Promise<boolean> {
    return this.products.exists({
      where:
        excludeId === undefined ? { upcCode } : { upcCode, id: Not(excludeId) },
    });
  }

  async search(criteria: ProductSearch): Promise<ProductPage> {
    const query = this.products
      .createQueryBuilder('p')
      .innerJoinAndSelect('p.subcategory', 's')
      .innerJoinAndSelect('s.category', 'c');
    if (criteria.search) {
      query.where(
        `(p.upcDescription ILIKE :term OR p.upcCode LIKE :term OR c.code ILIKE :term OR s.code ILIKE :term)`,
        { term: `%${escapeLikePattern(criteria.search)}%` },
      );
    }
    const [entities, total] = await query
      .orderBy('p.updatedDate', 'DESC')
      .addOrderBy('p.id', 'DESC')
      .skip((criteria.page - 1) * criteria.pageSize)
      .take(criteria.pageSize)
      .getManyAndCount();
    return { items: entities.map(toDomainProduct), total };
  }

  async save(product: Product): Promise<Product> {
    try {
      const saved = await this.products.save(toOrmProduct(product));
      const reloaded = await this.products.findOneOrFail({
        where: { id: saved.id },
      });
      return toDomainProduct(reloaded);
    } catch (error: unknown) {
      if (isUniqueViolation(error)) {
        throw new UpcAlreadyExistsError(product.upcCode.value);
      }
      throw error;
    }
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.products.delete({ id });
    return (result.affected ?? 0) > 0;
  }
}
