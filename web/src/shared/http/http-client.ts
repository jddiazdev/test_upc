import { API_URL } from "../config/env";
import { ApiError } from "./api-error";
import { decodeApiError } from "./decode-api-error";
import { notifyUnauthorized } from "./unauthorized-handler";

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

type QueryValue = string | number | undefined;

export interface RequestOptions<T> {
  readonly method?: HttpMethod;
  readonly path: string;
  readonly token?: string;
  readonly body?: object;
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

function buildHeaders(token: string | undefined, hasBody: boolean): Headers {
  const headers = new Headers({ Accept: "application/json" });
  if (hasBody) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return headers;
}

export async function apiRequest<T>(options: RequestOptions<T>): Promise<T> {
  let response: Response;
  try {
    response = await fetch(buildUrl(options.path, options.query), {
      method: options.method ?? "GET",
      headers: buildHeaders(options.token, options.body !== undefined),
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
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
    if (response.status === 401 && options.token) {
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
