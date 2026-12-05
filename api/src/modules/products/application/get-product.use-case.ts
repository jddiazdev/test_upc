import { Inject, Injectable } from '@nestjs/common';
import { ProductNotFoundError } from '../domain/product.errors';
import {
  PRODUCT_REPOSITORY,
  type ProductRepository,
} from '../domain/product.repository';
import { toProductView, type ProductView } from './product.view';

@Injectable()
export class GetProductUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepository,
  ) {}

  async execute(id: number): Promise<ProductView> {
    const product = await this.products.findById(id);
    if (!product) {
      throw new ProductNotFoundError(id);
    }
    return toProductView(product);
  }
}
