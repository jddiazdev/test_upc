import { apiRequest } from "@/shared/http/http-client";
import { decodeSession, type Session } from "../domain/session";
import type { LoginFormValues } from "../domain/login-form";

export function login(values: LoginFormValues): Promise<Session> {
  return apiRequest({
    method: "POST",
    path: "/auth/login",
    body: { username: values.username.trim(), password: values.password },
    handleUnauthorized: false,
    decode: decodeSession,
  });
}

export function fetchSession(): Promise<Session> {
  return apiRequest({
    path: "/auth/me",
    handleUnauthorized: false,
    decode: decodeSession,
  });
}

export function logout(): Promise<void> {
  return apiRequest({
    method: "POST",
    path: "/auth/logout",
    handleUnauthorized: false,
    decode: () => undefined,
  });
}
