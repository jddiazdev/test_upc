import type { FieldErrorCode } from "@/shared/i18n/messages";

export interface LoginFormValues {
  readonly username: string;
  readonly password: string;
}

export type LoginFormErrors = Partial<Record<keyof LoginFormValues, FieldErrorCode>>;

export const EMPTY_LOGIN_FORM: LoginFormValues = { username: "", password: "" };

export function validateLoginForm(values: LoginFormValues): LoginFormErrors {
  const errors: { username?: FieldErrorCode; password?: FieldErrorCode } = {};
  if (values.username.trim() === "") {
    errors.username = "required";
  }
  if (values.password === "") {
    errors.password = "required";
  }
  return errors;
}
