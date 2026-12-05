import { BarcodeArt } from "@/modules/auth/presentation/barcode-art";
import { LoginForm } from "@/modules/auth/presentation/login-form";
import { RedirectWhenSignedIn } from "@/modules/auth/presentation/redirect-when-signed-in";
import { messages } from "@/shared/i18n/messages";

export default function LoginPage(): React.JSX.Element {
  return (
    <RedirectWhenSignedIn>
      <main className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
        <section className="flex flex-col justify-between bg-ink px-8 py-10 text-white sm:px-14 lg:py-14">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-amber-mark">
            {messages.app.name}
          </p>
          <div className="my-14 space-y-8 lg:my-0">
            <div className="space-y-4">
              <h2 className="max-w-md text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
                {messages.login.panelTitle}
              </h2>
              <p className="max-w-md text-base leading-relaxed text-white/65">
                {messages.login.panelBody}
              </p>
            </div>
            <BarcodeArt />
          </div>
          <p className="hidden text-sm text-white/40 lg:block">{messages.login.panelFooter}</p>
        </section>

        <section className="flex items-center bg-white px-8 py-12 sm:px-14">
          <div className="mx-auto w-full max-w-sm">
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
              {messages.login.title}
            </h1>
            <p className="mt-2 text-sm text-slate-500">{messages.login.subtitle}</p>
            <div className="mt-8">
              <LoginForm />
            </div>
            <p className="mt-10 text-xs text-slate-400 lg:hidden">{messages.login.panelFooter}</p>
          </div>
        </section>
      </main>
    </RedirectWhenSignedIn>
  );
}
