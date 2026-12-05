export interface Env {
  DATABASE_URL: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN_SECONDS: number;
  PORT: number;
  CORS_ORIGIN: string;
  COOKIE_SECURE: boolean;
  CSV_PATH: string;
  IMPORT_REPORT_PATH: string;
}

function requiredText(raw: Record<string, unknown>, key: string): string {
  const value = raw[key];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`La variable de entorno ${key} es obligatoria.`);
  }
  return value.trim();
}

function optionalText(
  raw: Record<string, unknown>,
  key: string,
  fallback: string,
): string {
  const value = raw[key];
  return typeof value === 'string' && value.trim() !== ''
    ? value.trim()
    : fallback;
}

function positiveInteger(
  raw: Record<string, unknown>,
  key: string,
  fallback: number,
): number {
  const value = raw[key];
  if (value === undefined || value === '') {
    return fallback;
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(
      `La variable de entorno ${key} debe ser un entero positivo.`,
    );
  }
  return parsed;
}

function booleanFlag(
  raw: Record<string, unknown>,
  key: string,
  fallback: boolean,
): boolean {
  const value = raw[key];
  if (value === undefined || value === '') {
    return fallback;
  }
  if (value === 'true') {
    return true;
  }
  if (value === 'false') {
    return false;
  }
  throw new Error(`La variable de entorno ${key} debe ser true o false.`);
}

const MIN_JWT_SECRET_LENGTH = 32;

export function validateEnv(raw: Record<string, unknown>): Env {
  const jwtSecret = requiredText(raw, 'JWT_SECRET');
  if (jwtSecret.length < MIN_JWT_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET debe tener al menos ${MIN_JWT_SECRET_LENGTH} caracteres.`,
    );
  }
  return {
    DATABASE_URL: requiredText(raw, 'DATABASE_URL'),
    JWT_SECRET: jwtSecret,
    JWT_EXPIRES_IN_SECONDS: positiveInteger(
      raw,
      'JWT_EXPIRES_IN_SECONDS',
      28800,
    ),
    PORT: positiveInteger(raw, 'PORT', 3000),
    CORS_ORIGIN: optionalText(raw, 'CORS_ORIGIN', 'http://localhost:3001'),
    COOKIE_SECURE: booleanFlag(raw, 'COOKIE_SECURE', false),
    CSV_PATH: optionalText(raw, 'CSV_PATH', '../data/productos.csv'),
    IMPORT_REPORT_PATH: optionalText(
      raw,
      'IMPORT_REPORT_PATH',
      './import-report.json',
    ),
  };
}
