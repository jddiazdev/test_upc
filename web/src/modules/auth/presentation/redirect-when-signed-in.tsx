"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "../application/auth-provider";

export function RedirectWhenSignedIn({ children }: { readonly children: ReactNode }): React.JSX.Element {
  const router = useRouter();
  const { status } = useAuth();

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/products");
    }
  }, [status, router]);

  return <>{children}</>;
}
