import type { Clock } from '../../../shared/domain/clock';
import { Product } from '../domain/product';
import type {
  ClassificationLookup,
  ClassificationResult,
} from '../domain/classification.lookup';
import type {
  ProductPage,
  ProductRepository,
  ProductSearch,
} from '../domain/product.repository';

export class FixedClock implements Clock {
  constructor(private readonly instant: Date) {}

  now(): Date {
    return this.instant;
  }
}

export class InMemoryProductRepository implements ProductRepository {
  private readonly stored = new Map<number, Product>();
  private nextId = 1;

  findById(id: number): Promise<Product | null> {
    return Promise.resolve(this.stored.get(id) ?? null);
  }

  existsByUpcCode(
    upcCode: string,
    excludeId: number | undefined,
  ): Promise<boolean> {
    const found = [...this.stored.values()].some(
      (product) =>
        product.upcCode.value === upcCode && product.id !== excludeId,
    );
    return Promise.resolve(found);
  }

  search(criteria: ProductSearch): Promise<ProductPage> {
    const all = [...this.stored.values()];
    const start = (criteria.page - 1) * criteria.pageSize;
    return Promise.resolve({
      items: all.slice(start, start + criteria.pageSize),
      total: all.length,
    });
  }

  save(product: Product): Promise<Product> {
    const id = product.id ?? this.nextId++;
    const persisted = Product.restore({
      id,
      sourceId: product.sourceId,
      upcCode: product.upcCode,
      upcDescription: product.upcDescription,
      classification: product.classification,
      dateAdded: product.dateAdded,
      updatedDate: product.updatedDate,
      addedBy: product.addedBy,
      modifiedBy: product.modifiedBy,
    });
    this.stored.set(id, persisted);
    return Promise.resolve(persisted);
  }

  delete(id: number): Promise<boolean> {
    return Promise.resolve(this.stored.delete(id));
  }
}

export class InMemoryClassificationLookup implements ClassificationLookup {
  private readonly subcategoriesByCategory = new Map<string, string[]>([
    ['LAC', ['LAC-LEC', 'LAC-YOG']],
    ['BEB', ['BEB-AGU']],
  ]);

  find(
    categoryCode: string,
    subCategoryCode: string,
  ): Promise<ClassificationResult> {
    const subcategories = this.subcategoriesByCategory.get(categoryCode);
    if (!subcategories) {
      return Promise.resolve({ kind: 'category_not_found' });
    }
    if (!subcategories.includes(subCategoryCode)) {
      return Promise.resolve({ kind: 'subcategory_not_in_category' });
    }
    return Promise.resolve({
      kind: 'found',
      classification: { subcategoryId: 1, categoryCode, subCategoryCode },
    });
  }
}
