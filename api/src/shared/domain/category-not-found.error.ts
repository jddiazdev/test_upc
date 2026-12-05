import { DomainError } from './domain-error';

export class CategoryNotFoundError extends DomainError {
  readonly kind = 'not_found';
  readonly code = 'category_not_found';

  constructor(categoryCode: string) {
    super(`La categoría "${categoryCode}" no existe.`, 'categoryCode');
  }
}
