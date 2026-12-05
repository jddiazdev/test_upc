import { DomainError } from '../../../shared/domain/domain-error';

export class InvalidCsvError extends DomainError {
  readonly kind = 'validation';
  readonly code = 'invalid_csv';

  constructor(reason: string) {
    super(`El archivo CSV no es válido: ${reason}`);
  }
}
