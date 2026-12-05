import { useId, type SelectHTMLAttributes } from "react";
import { FieldShell, describedBy } from "./field-shell";
import { inputClasses } from "./field-styles";

export interface SelectOption {
  readonly value: string;
  readonly label: string;
}

interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> {
  readonly label: string;
  readonly placeholder: string;
  readonly options: readonly SelectOption[];
  readonly error?: string;
  readonly hint?: string;
}

export function SelectField({
  label,
  placeholder,
  options,
  error,
  hint,
  ...rest
}: SelectFieldProps): React.JSX.Element {
  const id = useId();
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <select
        id={id}
        className={inputClasses(Boolean(error))}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        {...rest}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
