import type { Session } from "../domain/session";

export type AuthState =
  | { readonly status: "loading"; readonly session: null }
  | { readonly status: "authenticated"; readonly session: Session }
  | { readonly status: "anonymous"; readonly session: null };

const LOADING: AuthState = { status: "loading", session: null };
const ANONYMOUS: AuthState = { status: "anonymous", session: null };

const listeners = new Set<() => void>();

let state: AuthState = LOADING;

function replace(next: AuthState): void {
  state = next;
  listeners.forEach((listener) => listener());
}

export const sessionStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getSnapshot(): AuthState {
    return state;
  },

  getServerSnapshot(): AuthState {
    return LOADING;
  },

  setAuthenticated(session: Session): void {
    replace({ status: "authenticated", session });
  },

  setAnonymous(): void {
    replace(ANONYMOUS);
  },
};
