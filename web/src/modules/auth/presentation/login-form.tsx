"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { describeError, describeFieldError } from "@/shared/i18n/error-messages";
import { messages } from "@/shared/i18n/messages";
import { Alert } from "@/shared/presentation/ui/alert";
import { Button } from "@/shared/presentation/ui/button";
import { TextField } from "@/shared/presentation/ui/text-field";
import { useNotice } from "@/shared/presentation/notice-provider";
import { useAuth } from "../application/auth-provider";
import {
  EMPTY_LOGIN_FORM,
  validateLoginForm,
  type LoginFormErrors,
  type LoginFormValues,
} from "../domain/login-form";

export function LoginForm(): React.JSX.Element {
  const router = useRouter();
  const { login } = useAuth();
  const { notify } = useNotice();
  const [values, setValues] = useState<LoginFormValues>(EMPTY_LOGIN_FORM);
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  function update(field: keyof LoginFormValues, value: string): void {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const found = validateLoginForm(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      await login(values);
      notify("success", messages.login.welcome(values.username.trim()));
      router.replace("/products");
    } catch (error: unknown) {
      setFormError(describeError(error).message);
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {formError ? <Alert kind="error">{formError}</Alert> : null}
      <TextField
        label={messages.login.usernameLabel}
        type="text"
        autoComplete="username"
        autoFocus
        placeholder={messages.login.usernamePlaceholder}
        value={values.username}
        onChange={(event) => update("username", event.target.value)}
        error={errors.username ? describeFieldError(errors.username) : undefined}
      />
      <div className="space-y-1.5">
        <TextField
          label={messages.login.passwordLabel}
          type={passwordVisible ? "text" : "password"}
          autoComplete="current-password"
          placeholder={messages.login.passwordPlaceholder}
          value={values.password}
          onChange={(event) => update("password", event.target.value)}
          error={errors.password ? describeFieldError(errors.password) : undefined}
        />
        <button
          type="button"
          onClick={() => setPasswordVisible((visible) => !visible)}
          className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          {passwordVisible ? messages.login.hidePassword : messages.login.showPassword}
        </button>
      </div>
      <Button type="submit" className="w-full" loading={submitting} loadingLabel={messages.login.submitting}>
        {messages.login.submit}
      </Button>
    </form>
  );
}
