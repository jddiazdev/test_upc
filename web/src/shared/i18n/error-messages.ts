import { ApiError } from "../http/api-error";
import { messages, type ErrorCode, type FieldErrorCode } from "./messages";

function isErrorCode(code: string): code is ErrorCode {
  return code in messages.errors;
}

function isFieldErrorCode(code: string): code is FieldErrorCode {
  return code in messages.fieldErrors;
}

export interface ErrorDescription {
  readonly message: string;
  readonly reference: string | undefined;
}

export function describeError(error: unknown): ErrorDescription {
  if (error instanceof ApiError) {
    const message = isErrorCode(error.code)
      ? messages.errors[error.code]
      : messages.errors.unknown;
    return { message, reference: error.requestId };
  }
  return { message: messages.errors.unknown, reference: undefined };
}

export function describeFieldError(code: string): string {
  return isFieldErrorCode(code)
    ? messages.fieldErrors[code]
    : messages.fieldErrors.invalid;
}

export function toFieldErrorCode(code: string): FieldErrorCode {
  return isFieldErrorCode(code) ? code : "invalid";
}
