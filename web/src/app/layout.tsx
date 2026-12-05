import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthProvider } from "@/modules/auth/application/auth-provider";
import { messages } from "@/shared/i18n/messages";
import { NoticeProvider } from "@/shared/presentation/notice-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: messages.app.pageTitle,
  description: messages.app.pageDescription,
};

export default function RootLayout({ children }: { readonly children: ReactNode }): React.JSX.Element {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <NoticeProvider>
          <AuthProvider>{children}</AuthProvider>
        </NoticeProvider>
      </body>
    </html>
  );
}
