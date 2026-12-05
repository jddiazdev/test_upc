import { DomainError } from '../../../shared/domain/domain-error';

export class InvalidUpcCodeError extends DomainError {
  readonly kind = 'validation';
  readonly code = 'invalid_upc_code';

  constructor(raw: string) {
    super(
      `El código UPC "${raw}" debe tener exactamente 12 dígitos.`,
      'upcCode',
    );
  }
}

export class ProductNotFoundError extends DomainError {
  readonly kind = 'not_found';
  readonly code = 'product_not_found';

  constructor(productId: number) {
    super(`El producto con id ${productId} no existe.`);
  }
}

export class UpcAlreadyExistsError extends DomainError {
  readonly kind = 'conflict';
  readonly code = 'upc_already_exists';

  constructor(upcCode: string) {
    super(`El código UPC ${upcCode} ya existe en el catálogo.`, 'upcCode');
  }
}

export class SubcategoryNotInCategoryError extends DomainError {
  readonly kind = 'validation';
  readonly code = 'subcategory_not_in_category';

  constructor(categoryCode: string, subCategoryCode: string) {
    super(
      `La subcategoría "${subCategoryCode}" no pertenece a la categoría "${categoryCode}".`,
      'subCategoryCode',
    );
  }
}
