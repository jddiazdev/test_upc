import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Response } from 'express';
import { DomainError, type DomainErrorKind } from '../domain/domain-error';

export interface ErrorBody {
  readonly statusCode: number;
  readonly code: string;
  readonly message: string;
  readonly fieldErrors?: Record<string, string>;
  readonly requestId?: string;
}

const STATUS_BY_KIND: Record<DomainErrorKind, HttpStatus> = {
  validation: HttpStatus.BAD_REQUEST,
  unauthorized: HttpStatus.UNAUTHORIZED,
  forbidden: HttpStatus.FORBIDDEN,
  not_found: HttpStatus.NOT_FOUND,
  conflict: HttpStatus.CONFLICT,
};

const INTERNAL_MESSAGE =
  'Ocurrió un error inesperado. Si el problema persiste, comparte este identificador con soporte.';

function isFieldErrors(value: unknown): value is Record<string, string> {
  return (
    typeof value === 'object' &&
    value !== null &&
    Object.values(value).every((entry) => typeof entry === 'string')
  );
}

function readHttpExceptionBody(exception: HttpException): ErrorBody {
  const statusCode = exception.getStatus();
  const response = exception.getResponse();
  if (typeof response === 'object' && 'fieldErrors' in response) {
    const fieldErrors = response.fieldErrors;
    return {
      statusCode,
      code: 'validation_failed',
      message: 'Revisa los campos marcados.',
      ...(isFieldErrors(fieldErrors) ? { fieldErrors } : {}),
    };
  }
  return {
    statusCode,
    code: statusCode === 404 ? 'route_not_found' : 'bad_request',
    message: exception.message,
  };
}

@Catch()
export class DomainErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(DomainErrorFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const body = this.toBody(exception);
    response.status(body.statusCode).json(body);
  }

  private toBody(exception: unknown): ErrorBody {
    if (exception instanceof DomainError) {
      return {
        statusCode: STATUS_BY_KIND[exception.kind],
        code: exception.code,
        message: exception.message,
        ...(exception.field
          ? { fieldErrors: { [exception.field]: exception.code } }
          : {}),
      };
    }
    if (exception instanceof HttpException) {
      return readHttpExceptionBody(exception);
    }
    const requestId = randomUUID();
    const detail =
      exception instanceof Error ? exception.stack : String(exception);
    this.logger.error(`requestId=${requestId} ${detail ?? ''}`);
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: 'internal_error',
      message: INTERNAL_MESSAGE,
      requestId,
    };
  }
}
