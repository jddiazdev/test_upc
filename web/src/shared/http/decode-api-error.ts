import { isRecord } from "../decoders/primitives";
import { ApiError } from "./api-error";

function readFieldErrors(value: unknown): Record<string, string> {
  if (!isRecord(value)) {
    return {};
  }
  const entries = Object.entries(value).filter(
    (entry): entry is [string, string] => typeof entry[1] === "string",
  );
  return Object.fromEntries(entries);
}

export function decodeApiError(status: number, body: unknown): ApiError {
  if (!isRecord(body)) {
    return new ApiError({
      status,
      code: "unknown",
      fieldErrors: {},
      requestId: undefined,
    });
  }
  const { code, requestId, fieldErrors } = body;
  return new ApiError({
    status,
    code: typeof code === "string" ? code : "unknown",
    fieldErrors: readFieldErrors(fieldErrors),
    requestId: typeof requestId === "string" ? requestId : undefined,
  });
}
