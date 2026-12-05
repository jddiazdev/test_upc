import { Inject, Injectable } from '@nestjs/common';
import { CLOCK, type Clock } from '../../../shared/domain/clock';
import {
  CLASSIFICATION_LOOKUP,
  type ClassificationLookup,
} from '../domain/classification.lookup';
import {
  ProductNotFoundError,
  UpcAlreadyExistsError,
} from '../domain/product.errors';
import {
  PRODUCT_REPOSITORY,
  type ProductRepository,
} from '../domain/product.repository';
import { UpcCode } from '../domain/upc-code';
import type { ProductFormCommand } from './product.commands';
import { toProductView, type ProductView } from './product.view';
import { resolveClassification } from './resolve-classification';

export interface UpdateProductCommand extends ProductFormCommand {
  readonly id: number;
}

@Injectable()
export class UpdateProductUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepository,
    @Inject(CLASSIFICATION_LOOKUP)
    private readonly lookup: ClassificationLookup,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async execute(command: UpdateProductCommand): Promise<ProductView> {
    const product = await this.products.findById(command.id);
    if (!product) {
      throw new ProductNotFoundError(command.id);
    }
    const upcCode = UpcCode.create(command.upcCode.trim());
    const classification = await resolveClassification(
      this.lookup,
      command.categoryCode,
      command.subCategoryCode,
    );
    if (await this.products.existsByUpcCode(upcCode.value, command.id)) {
      throw new UpcAlreadyExistsError(upcCode.value);
    }
    product.update(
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
