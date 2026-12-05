export interface ApiErrorDetails {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: Readonly<Record<string, string>>;
  readonly requestId: string | undefined;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: Readonly<Record<string, string>>;
  readonly requestId: string | undefined;

  constructor(details: ApiErrorDetails) {
    super(details.code);
    this.name = "ApiError";
    this.status = details.status;
    this.code = details.code;
    this.fieldErrors = details.fieldErrors;
    this.requestId = details.requestId;
  }
}
