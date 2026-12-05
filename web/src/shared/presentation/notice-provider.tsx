"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { messages } from "../i18n/messages";
import type { AlertKind } from "./ui/alert";

interface Notice {
  readonly id: number;
  readonly kind: AlertKind;
  readonly text: string;
}

interface NoticeApi {
  readonly notify: (kind: AlertKind, text: string) => void;
}

const NoticeContext = createContext<NoticeApi | null>(null);

const AUTO_DISMISS_MS = 5000;

const TONE: Record<AlertKind, string> = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  error: "border-rose-200 bg-rose-50 text-rose-900",
  info: "border-sky-200 bg-sky-50 text-sky-900",
};

export function NoticeProvider({ children }: { readonly children: ReactNode }): React.JSX.Element {
  const [notices, setNotices] = useState<readonly Notice[]>([]);

  const dismiss = useCallback((id: number): void => {
    setNotices((current) => current.filter((notice) => notice.id !== id));
  }, []);

  const notify = useCallback(
    (kind: AlertKind, text: string): void => {
      const id = Date.now() + Math.random();
      setNotices((current) => [...current, { id, kind, text }]);
      setTimeout(() => dismiss(id), AUTO_DISMISS_MS);
    },
    [dismiss],
  );

  const api = useMemo<NoticeApi>(() => ({ notify }), [notify]);

  return (
    <NoticeContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex flex-col items-center gap-2 px-4"
      >
        {notices.map((notice) => (
          <div
            key={notice.id}
            className={`pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg ${TONE[notice.kind]}`}
          >
            <p className="flex-1">{notice.text}</p>
            <button
              type="button"
              onClick={() => dismiss(notice.id)}
              className="text-current opacity-60 hover:opacity-100"
              aria-label={messages.common.close}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </NoticeContext.Provider>
  );
}

export function useNotice(): NoticeApi {
  const context = useContext(NoticeContext);
  if (!context) {
    throw new Error("useNotice debe usarse dentro de NoticeProvider.");
  }
  return context;
}
