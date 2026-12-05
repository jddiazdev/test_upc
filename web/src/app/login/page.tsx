import { RedirectWhenSignedIn } from "@/modules/auth/presentation/redirect-when-signed-in";
import { LoginForm } from "@/modules/auth/presentation/login-form";
import { messages } from "@/shared/i18n/messages";

export default function LoginPage(): React.JSX.Element {
  return (
    <RedirectWhenSignedIn>
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-slate-50 to-white px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-bold text-white shadow-lg" aria-hidden="true">
              UPC
            </span>
            <h1 className="text-2xl font-bold text-slate-900">{messages.login.title}</h1>
            <p className="mt-2 text-sm text-slate-500">{messages.login.subtitle}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <LoginForm />
          </div>
          <p className="mt-6 text-center text-sm text-slate-400">{messages.app.tagline}</p>
        </div>
      </main>
    </RedirectWhenSignedIn>
  );
}
