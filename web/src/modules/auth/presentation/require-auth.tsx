"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { messages } from "@/shared/i18n/messages";
import { Spinner } from "@/shared/presentation/ui/spinner";
import { useAuth } from "../application/auth-provider";

export function RequireAuth({ children }: { readonly children: ReactNode }): React.JSX.Element {
  const router = useRouter();
  const { status } = useAuth();

  useEffect(() => {
    if (status === "anonymous") {
      router.replace("/login");
    }
  }, [status, router]);

  if (status !== "authenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner label={messages.common.loading} />
      </div>
    );
  }
  return <>{children}</>;
}
