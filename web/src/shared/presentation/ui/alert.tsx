import type { ReactNode } from "react";

export type AlertKind = "error" | "success" | "info";

const STYLES: Record<AlertKind, string> = {
  error: "border-rose-200 bg-rose-50 text-rose-800",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  info: "border-sky-200 bg-sky-50 text-sky-800",
};

interface AlertProps {
  readonly kind: AlertKind;
  readonly title?: string;
  readonly children: ReactNode;
}

export function Alert({ kind, title, children }: AlertProps): React.JSX.Element {
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={`rounded-lg border px-4 py-3 text-sm ${STYLES[kind]}`}
    >
      {title ? <p className="font-semibold">{title}</p> : null}
      <div className={title ? "mt-1" : undefined}>{children}</div>
    </div>
  );
}
