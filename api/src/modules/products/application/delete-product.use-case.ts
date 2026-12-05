import { Inject, Injectable } from '@nestjs/common';
import { ProductNotFoundError } from '../domain/product.errors';
import {
  PRODUCT_REPOSITORY,
  type ProductRepository,
} from '../domain/product.repository';

@Injectable()
export class DeleteProductUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepository,
  ) {}

  async execute(id: number): Promise<void> {
    const deleted = await this.products.delete(id);
    if (!deleted) {
      throw new ProductNotFoundError(id);
    }
  }
}
