"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { setUnauthorizedHandler } from "@/shared/http/unauthorized-handler";
import { messages } from "@/shared/i18n/messages";
import { useNotice } from "@/shared/presentation/notice-provider";
import type { LoginFormValues } from "../domain/login-form";
import { canManageProducts, type Session } from "../domain/session";
import * as authApi from "../infrastructure/auth-api";
import { sessionStore, type AuthState } from "../infrastructure/session-store";

export type AuthStatus = AuthState["status"];

export interface AuthContextValue {
  readonly status: AuthStatus;
  readonly session: Session | null;
  readonly canManageProducts: boolean;
  readonly login: (values: LoginFormValues) => Promise<void>;
  readonly logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { readonly children: ReactNode }): React.JSX.Element {
  const router = useRouter();
  const { notify } = useNotice();
  const { status, session } = useSyncExternalStore(
    sessionStore.subscribe,
    sessionStore.getSnapshot,
    sessionStore.getServerSnapshot,
  );

  useEffect(() => {
    let cancelled = false;
    authApi.fetchSession().then(
      (restored) => {
        if (!cancelled) {
          sessionStore.setAuthenticated(restored);
        }
      },
      () => {
        if (!cancelled) {
          sessionStore.setAnonymous();
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      sessionStore.setAnonymous();
      notify("info", messages.login.sessionExpired);
    });
    return () => setUnauthorizedHandler(null);
  }, [notify]);

  const login = useCallback(async (values: LoginFormValues): Promise<void> => {
    const nextSession = await authApi.login(values);
    sessionStore.setAuthenticated(nextSession);
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    await authApi.logout().catch(() => undefined);
    sessionStore.setAnonymous();
    notify("info", messages.login.loggedOut);
    router.replace("/login");
  }, [notify, router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      session,
      canManageProducts: session ? canManageProducts(session.role) : false,
      login,
      logout,
    }),
    [status, session, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider.");
  }
  return context;
}
