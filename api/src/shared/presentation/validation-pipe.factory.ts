import { BadRequestException, ValidationPipe } from '@nestjs/common';
import type { ValidationError } from 'class-validator';

function firstConstraint(error: ValidationError): string {
  if (error.constraints && 'whitelistValidation' in error.constraints) {
    return 'not_allowed';
  }
  const constraints = error.constraints ? Object.values(error.constraints) : [];
  return constraints[0] ?? 'invalid';
}

function collectFieldErrors(errors: ValidationError[]): Record<string, string> {
  return Object.fromEntries(
    errors.map((error) => [error.property, firstConstraint(error)]),
  );
}

export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (errors: ValidationError[]) =>
      new BadRequestException({ fieldErrors: collectFieldErrors(errors) }),
  });
}
