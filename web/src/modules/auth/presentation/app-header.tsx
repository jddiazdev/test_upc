"use client";

import Link from "next/link";
import { messages } from "@/shared/i18n/messages";
import { Button } from "@/shared/presentation/ui/button";
import { useAuth } from "../application/auth-provider";

export function AppHeader(): React.JSX.Element {
  const { session, canManageProducts, logout } = useAuth();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/products" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-ink text-xs font-bold tracking-wider text-amber-mark" aria-hidden="true">
            UPC
          </span>
          <span className="text-base font-semibold text-slate-900">{messages.app.name}</span>
        </Link>
        {session ? (
          <div className="flex items-center gap-3">
            <div className="text-right leading-tight">
              <p className="text-sm font-medium text-slate-900">{session.username}</p>
              <p className="text-xs text-slate-500">
                {messages.roles[session.role]}
                {canManageProducts ? "" : ` · ${messages.header.readOnlyBadge}`}
              </p>
            </div>
            <Button variant="secondary" onClick={() => void logout()}>
              {messages.header.logout}
            </Button>
          </div>
        ) : null}
      </div>
    </header>
  );
}
