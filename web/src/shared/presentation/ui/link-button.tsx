import Link from "next/link";
import type { ComponentProps } from "react";
import { buttonClasses, type ButtonVariant } from "./button-styles";

interface LinkButtonProps extends ComponentProps<typeof Link> {
  readonly variant?: ButtonVariant;
}

export function LinkButton({
  variant = "primary",
  className,
  ...rest
}: LinkButtonProps): React.JSX.Element {
  return <Link className={buttonClasses(variant, className)} {...rest} />;
}
