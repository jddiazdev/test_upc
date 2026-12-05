import { QueryFailedError } from 'typeorm';

const UNIQUE_VIOLATION = '23505';

function hasSqlState(value: unknown): value is { code: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'code' in value &&
    typeof value.code === 'string'
  );
}

export function isUniqueViolation(error: unknown): boolean {
  if (!(error instanceof QueryFailedError)) {
    return false;
  }
  const driverError: unknown = error.driverError;
  return hasSqlState(driverError) && driverError.code === UNIQUE_VIOLATION;
}
