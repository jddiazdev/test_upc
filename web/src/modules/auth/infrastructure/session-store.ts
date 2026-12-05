import { decodeSession, type Session } from "../domain/session";

const STORAGE_KEY = "upc.session";

const listeners = new Set<() => void>();

let cachedRaw: string | null | undefined;
let cachedSession: Session | null = null;

function parseSession(raw: string): Session | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    return decodeSession(parsed);
  } catch {
    return null;
  }
}

function notify(): void {
  listeners.forEach((listener) => listener());
}

function handleStorageEvent(event: StorageEvent): void {
  if (event.key === STORAGE_KEY || event.key === null) {
    notify();
  }
}

export const sessionStore = {
  subscribe(listener: () => void): () => void {
    if (listeners.size === 0) {
      window.addEventListener("storage", handleStorageEvent);
    }
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) {
        window.removeEventListener("storage", handleStorageEvent);
      }
    };
  },

  getSnapshot(): Session | null {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedSession = raw === null ? null : parseSession(raw);
    }
    return cachedSession;
  },

  getServerSnapshot(): Session | null {
    return null;
  },

  save(session: Session): void {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    notify();
  },

  clear(): void {
    window.localStorage.removeItem(STORAGE_KEY);
    notify();
  },
};
