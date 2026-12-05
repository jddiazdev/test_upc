"use client";

import { messages } from "@/shared/i18n/messages";
import { Alert } from "@/shared/presentation/ui/alert";
import { SelectField } from "@/shared/presentation/ui/select-field";
import { useCategories, useSubcategories } from "../application/use-catalog";

interface CategorySubcategoryFieldsProps {
  readonly token: string;
  readonly categoryCode: string;
  readonly subCategoryCode: string;
  readonly categoryError: string | undefined;
  readonly subCategoryError: string | undefined;
  readonly disabled: boolean;
  readonly onCategoryChange: (categoryCode: string) => void;
  readonly onSubCategoryChange: (subCategoryCode: string) => void;
}

export function CategorySubcategoryFields({
  token,
  categoryCode,
  subCategoryCode,
  categoryError,
  subCategoryError,
  disabled,
  onCategoryChange,
  onSubCategoryChange,
}: CategorySubcategoryFieldsProps): React.JSX.Element {
  const { state: categories, reload: reloadCategories } = useCategories(token);
  const { state: subcategories } = useSubcategories(token, categoryCode);
  const form = messages.products.form;

  if (categories.status === "error") {
    return (
      <Alert kind="error">
        <p>{form.catalogLoadError}</p>
        <button
          type="button"
          onClick={reloadCategories}
          className="mt-2 font-semibold underline"
        >
          {messages.common.retry}
        </button>
      </Alert>
    );
  }

  const categoryOptions =
    categories.status === "success"
      ? categories.data.map((category) => ({ value: category.code, label: category.code }))
      : [];
  const subcategoryOptions =
    subcategories.status === "success"
      ? subcategories.data.map((subcategory) => ({
          value: subcategory.code,
          label: subcategory.code,
        }))
      : [];

  const subcategoryHint =
    categoryCode === ""
      ? form.subCategoryChooseCategoryFirst
      : subcategories.status === "loading"
        ? form.subCategoryLoading
        : undefined;

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <SelectField
        data-field="categoryCode"
        label={form.categoryLabel}
        placeholder={form.categoryPlaceholder}
        options={categoryOptions}
        value={categoryCode}
        onChange={(event) => onCategoryChange(event.target.value)}
        disabled={disabled || categories.status === "loading"}
        error={categoryError}
      />
      <SelectField
        data-field="subCategoryCode"
        label={form.subCategoryLabel}
        placeholder={form.subCategoryPlaceholder}
        options={subcategoryOptions}
        value={subCategoryCode}
        onChange={(event) => onSubCategoryChange(event.target.value)}
        disabled={disabled || categoryCode === "" || subcategories.status !== "success"}
        error={subCategoryError}
        hint={subcategoryHint}
      />
    </div>
  );
}
