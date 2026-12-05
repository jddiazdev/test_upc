import { Inject, Injectable } from '@nestjs/common';
import { CLOCK, type Clock } from '../../../shared/domain/clock';
import {
  CLASSIFICATION_LOOKUP,
  type ClassificationLookup,
} from '../domain/classification.lookup';
import { Product } from '../domain/product';
import { UpcAlreadyExistsError } from '../domain/product.errors';
import {
  PRODUCT_REPOSITORY,
  type ProductRepository,
} from '../domain/product.repository';
import { UpcCode } from '../domain/upc-code';
import type { ProductFormCommand } from './product.commands';
import { toProductView, type ProductView } from './product.view';
import { resolveClassification } from './resolve-classification';

@Injectable()
export class CreateProductUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepository,
    @Inject(CLASSIFICATION_LOOKUP)
    private readonly lookup: ClassificationLookup,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(command: ProductFormCommand): Promise<ProductView> {
    const upcCode = UpcCode.create(command.upcCode.trim());
    const classification = await resolveClassification(
      this.lookup,
      command.categoryCode,
      command.subCategoryCode,
    );
    if (await this.products.existsByUpcCode(upcCode.value, undefined)) {
      throw new UpcAlreadyExistsError(upcCode.value);
    }
    const product = Product.create(
      {
        upcCode: upcCode.value,
        upcDescription: command.upcDescription,
        classification,
      },
      { actor: command.actor, at: this.clock.now() },
    );
    return toProductView(await this.products.save(product));
  }
}
