import type { ComponentProps } from "react";
import { buttonClasses, type ButtonVariant } from "./button-styles";
import { Spinner } from "./spinner";

interface ButtonProps extends ComponentProps<"button"> {
  readonly variant?: ButtonVariant;
  readonly loading?: boolean;
  readonly loadingLabel?: string;
}

export function Button({
  variant = "primary",
  loading = false,
  loadingLabel,
  className,
  disabled,
  children,
  type = "button",
  ...rest
}: ButtonProps): React.JSX.Element {
  return (
    <button
      type={type}
      className={buttonClasses(variant, className)}
      disabled={disabled || loading}
      aria-busy={loading}
      {...rest}
    >
      {loading && loadingLabel ? <Spinner label={loadingLabel} /> : children}
    </button>
  );
}
