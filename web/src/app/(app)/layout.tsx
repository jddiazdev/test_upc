import type { ReactNode } from "react";
import { AppHeader } from "@/modules/auth/presentation/app-header";
import { RequireAuth } from "@/modules/auth/presentation/require-auth";

export default function AppLayout({ children }: { readonly children: ReactNode }): React.JSX.Element {
  return (
    <RequireAuth>
      <AppHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">{children}</main>
    </RequireAuth>
  );
}
