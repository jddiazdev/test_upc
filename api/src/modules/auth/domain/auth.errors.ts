import { DomainError } from '../../../shared/domain/domain-error';

export class InvalidCredentialsError extends DomainError {
  readonly kind = 'unauthorized';
  readonly code = 'invalid_credentials';

  constructor() {
    super('Usuario o contraseña incorrectos.');
  }
}

export class InvalidTokenError extends DomainError {
  readonly kind = 'unauthorized';
  readonly code = 'invalid_token';

  constructor() {
    super('La sesión no es válida o ha expirado.');
  }
}

export class InsufficientRoleError extends DomainError {
  readonly kind = 'forbidden';
  readonly code = 'insufficient_role';

  constructor() {
    super('No tienes permisos para realizar esta acción.');
  }
}
