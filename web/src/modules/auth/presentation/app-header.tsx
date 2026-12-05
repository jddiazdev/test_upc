"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { messages } from "@/shared/i18n/messages";
import { Button } from "@/shared/presentation/ui/button";
import { useAuth } from "../application/auth-provider";

interface NavItem {
  readonly href: string;
  readonly label: string;
}

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppHeader(): React.JSX.Element {
  const { session, canManageProducts, logout } = useAuth();
  const pathname = usePathname();

  const navItems: NavItem[] = [
    { href: "/products", label: messages.header.products },
    ...(canManageProducts ? [{ href: "/import", label: messages.header.importCsv }] : []),
  ];

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-8">
          <Link href="/products" className="flex items-center gap-2.5">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-md bg-ink text-xs font-bold tracking-wider text-amber-mark"
              aria-hidden="true"
            >
              UPC
            </span>
            <span className="text-base font-semibold text-slate-900">{messages.app.name}</span>
          </Link>
          <nav aria-label={messages.header.navLabel} className="flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                  isActive(pathname, item.href)
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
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
