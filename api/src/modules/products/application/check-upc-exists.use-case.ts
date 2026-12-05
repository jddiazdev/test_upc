import { Inject, Injectable } from '@nestjs/common';
import {
  PRODUCT_REPOSITORY,
  type ProductRepository,
} from '../domain/product.repository';

export interface UpcExistsView {
  readonly exists: boolean;
}

@Injectable()
export class CheckUpcExistsUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepository,
  ) {}

  async execute(
    upcCode: string,
    excludeId: number | undefined,
  ): Promise<UpcExistsView> {
    const exists = await this.products.existsByUpcCode(
      upcCode.trim(),
      excludeId,
    );
    return { exists };
  }
}
