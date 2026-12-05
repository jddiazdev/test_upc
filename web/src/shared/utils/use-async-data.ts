import { useCallback, useEffect, useRef, useState } from "react";

export type AsyncState<T> =
  | { readonly status: "idle" }
  | { readonly status: "loading" }
  | { readonly status: "success"; readonly data: T }
  | { readonly status: "error"; readonly error: unknown };

interface Settled<T> {
  readonly requestKey: string;
  readonly outcome: AsyncState<T>;
}

export interface AsyncResult<T> {
  readonly state: AsyncState<T>;
  readonly reload: () => void;
}

export function useAsyncData<T>(
  loader: (() => Promise<T>) | null,
  key: string,
): AsyncResult<T> {
  const [reloadCount, setReloadCount] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const loaderRef = useRef(loader);
  const requestKey = `${key}#${reloadCount}`;
  const isEnabled = loader !== null;

  useEffect(() => {
    loaderRef.current = loader;
  });

  useEffect(() => {
    const load = loaderRef.current;
    if (!isEnabled || !load) {
      return;
    }
    let cancelled = false;
    load().then(
      (data) => {
        if (!cancelled) {
          setSettled({ requestKey, outcome: { status: "success", data } });
        }
      },
      (error: unknown) => {
        if (!cancelled) {
          setSettled({ requestKey, outcome: { status: "error", error } });
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [requestKey, isEnabled]);

  const reload = useCallback((): void => setReloadCount((count) => count + 1), []);

  if (!isEnabled) {
    return { state: { status: "idle" }, reload };
  }
  const state: AsyncState<T> =
    settled && settled.requestKey === requestKey
      ? settled.outcome
      : { status: "loading" };
  return { state, reload };
}
