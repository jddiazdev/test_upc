import { API_URL } from "../config/env";
import { ApiError } from "./api-error";
import { decodeApiError } from "./decode-api-error";
import { notifyUnauthorized } from "./unauthorized-handler";

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

type QueryValue = string | number | undefined;

export interface RequestOptions<T> {
  readonly method?: HttpMethod;
  readonly path: string;
  readonly handleUnauthorized?: boolean;
  readonly body?: object;
  readonly textBody?: { readonly content: string; readonly contentType: string };
  readonly query?: Readonly<Record<string, QueryValue>>;
  readonly decode: (data: unknown) => T;
}

function buildUrl(path: string, query: RequestOptions<unknown>["query"]): string {
  const url = new URL(path, API_URL);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (text === "") {
    return undefined;
  }
  try {
    const parsed: unknown = JSON.parse(text);
    return parsed;
  } catch {
    return undefined;
  }
}

function buildHeaders(contentType: string | undefined): Headers {
  const headers = new Headers({ Accept: "application/json" });
  if (contentType) {
    headers.set("Content-Type", contentType);
  }
  return headers;
}

function contentTypeOf(options: RequestOptions<unknown>): string | undefined {
  if (options.textBody) {
    return options.textBody.contentType;
  }
  return options.body === undefined ? undefined : "application/json";
}

function serializeBody(options: RequestOptions<unknown>): string | undefined {
  if (options.textBody) {
    return options.textBody.content;
  }
  return options.body === undefined ? undefined : JSON.stringify(options.body);
}

export async function apiRequest<T>(options: RequestOptions<T>): Promise<T> {
  let response: Response;
  try {
    response = await fetch(buildUrl(options.path, options.query), {
      method: options.method ?? "GET",
      credentials: "include",
      headers: buildHeaders(contentTypeOf(options)),
      body: serializeBody(options),
    });
  } catch {
    throw new ApiError({
      status: 0,
      code: "network_error",
      fieldErrors: {},
      requestId: undefined,
    });
  }
  const body = await readBody(response);
  if (!response.ok) {
    if (response.status === 401 && options.handleUnauthorized !== false) {
      notifyUnauthorized();
    }
    throw decodeApiError(response.status, body);
  }
  try {
    return options.decode(body);
  } catch {
    throw new ApiError({
      status: response.status,
      code: "unexpected_response",
      fieldErrors: {},
      requestId: undefined,
    });
  }
}
