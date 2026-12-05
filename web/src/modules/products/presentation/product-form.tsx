"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { CategorySubcategoryFields } from "@/modules/catalog/presentation/category-subcategory-fields";
import { ApiError } from "@/shared/http/api-error";
import { describeError, describeFieldError, toFieldErrorCode } from "@/shared/i18n/error-messages";
import { messages, type FieldErrorCode } from "@/shared/i18n/messages";
import { useNotice } from "@/shared/presentation/notice-provider";
import { Alert } from "@/shared/presentation/ui/alert";
import { Button } from "@/shared/presentation/ui/button";
import { LinkButton } from "@/shared/presentation/ui/link-button";
import { TextField } from "@/shared/presentation/ui/text-field";
import {
  firstInvalidField,
  isValidUpcCode,
  PRODUCT_FORM_FIELDS,
  validateProductForm,
  type ProductFormErrors,
  type ProductFormField,
  type ProductFormValues,
} from "../domain/product-form";
import * as productsApi from "../infrastructure/products-api";

type UpcCheck = "idle" | "checking" | "available";

interface ProductFormProps {
  readonly token: string;
  readonly initialValues: ProductFormValues;
  readonly productId: number | undefined;
}

function isFormField(key: string): key is ProductFormField {
  return PRODUCT_FORM_FIELDS.some((field) => field === key);
}

function fieldErrorsFromApi(error: ApiError): ProductFormErrors {
  const errors: { -readonly [K in ProductFormField]?: FieldErrorCode } = {};
  for (const [field, code] of Object.entries(error.fieldErrors)) {
    if (isFormField(field)) {
      errors[field] = toFieldErrorCode(code);
    }
  }
  return errors;
}

export function ProductForm({ token, initialValues, productId }: ProductFormProps): React.JSX.Element {
  const router = useRouter();
  const { notify } = useNotice();
  const [values, setValues] = useState<ProductFormValues>(initialValues);
  const [errors, setErrors] = useState<ProductFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [upcCheck, setUpcCheck] = useState<UpcCheck>("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const isEditing = productId !== undefined;
  const text = messages.products.form;

  function clearError(field: ProductFormField): void {
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError(null);
  }

  function update(field: ProductFormField, value: string): void {
    setValues((current) => ({ ...current, [field]: value }));
    clearError(field);
    if (field === "upcCode") {
      setUpcCheck("idle");
    }
  }

  function changeCategory(categoryCode: string): void {
    setValues((current) => ({ ...current, categoryCode, subCategoryCode: "" }));
    setErrors((current) => ({ ...current, categoryCode: undefined, subCategoryCode: undefined }));
  }

  async function findDuplicateUpc(): Promise<boolean> {
    try {
      return await productsApi.upcCodeExists(token, values.upcCode, productId);
    } catch {
      return false;
    }
  }

  async function checkUpcOnBlur(): Promise<void> {
    if (!isValidUpcCode(values.upcCode)) {
      return;
    }
    setUpcCheck("checking");
    const duplicated = await findDuplicateUpc();
    if (duplicated) {
      setErrors((current) => ({ ...current, upcCode: "upc_already_exists" }));
      setUpcCheck("idle");
    } else {
      setUpcCheck("available");
    }
  }

  function focusField(field: ProductFormField): void {
    formRef.current?.querySelector<HTMLElement>(`[data-field="${field}"]`)?.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const found = validateProductForm(values);
    if (Object.keys(found).length === 0 && (await findDuplicateUpc())) {
      found.upcCode = "upc_already_exists";
    }
    setErrors(found);
    const invalid = firstInvalidField(found);
    if (invalid) {
      focusField(invalid);
      return;
    }
    setSubmitting(true);
    setFormError(null);
    setReference(undefined);
    try {
      if (productId !== undefined) {
        await productsApi.updateProduct(token, productId, values);
      } else {
        await productsApi.createProduct(token, values);
      }
      notify("success", isEditing ? messages.products.notices.updated : messages.products.notices.created);
      router.push("/products");
    } catch (error: unknown) {
      const description = describeError(error);
      if (error instanceof ApiError) {
        const fromApi = fieldErrorsFromApi(error);
        setErrors(fromApi);
        const invalidField = firstInvalidField(fromApi);
        if (invalidField) {
          focusField(invalidField);
        }
      }
      setFormError(description.message);
      setReference(description.reference);
      setSubmitting(false);
    }
  }

  const fieldError = (field: ProductFormField): string | undefined => {
    const code = errors[field];
    return code ? describeFieldError(code) : undefined;
  };

  const upcHint =
    upcCheck === "checking" ? text.upcChecking : upcCheck === "available" ? text.upcAvailable : text.upcHint;

  return (
    <form
      ref={formRef}
      onSubmit={(event) => void submit(event)}
      noValidate
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      {formError ? (
        <Alert kind="error" title={text.formErrorTitle}>
          <p>{formError}</p>
          {reference ? (
            <p className="mt-1 font-mono text-xs">
              {messages.errors.referenceLabel} {reference}
            </p>
          ) : null}
        </Alert>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          data-field="upcCode"
          label={text.upcLabel}
          inputMode="numeric"
          autoComplete="off"
          maxLength={12}
          value={values.upcCode}
          onChange={(event) => update("upcCode", event.target.value.replace(/\D/g, ""))}
          onBlur={() => void checkUpcOnBlur()}
          error={fieldError("upcCode")}
          hint={upcHint}
        />
        <TextField
          data-field="upcDescription"
          label={text.descriptionLabel}
          placeholder={text.descriptionPlaceholder}
          value={values.upcDescription}
          onChange={(event) => update("upcDescription", event.target.value)}
          error={fieldError("upcDescription")}
        />
      </div>

      <CategorySubcategoryFields
        token={token}
        categoryCode={values.categoryCode}
        subCategoryCode={values.subCategoryCode}
        categoryError={fieldError("categoryCode")}
        subCategoryError={fieldError("subCategoryCode")}
        disabled={submitting}
        onCategoryChange={changeCategory}
        onSubCategoryChange={(code) => update("subCategoryCode", code)}
      />

      <p className="text-sm text-slate-500">{text.auditNotice}</p>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
        <LinkButton variant="secondary" href="/products">
          {messages.common.cancel}
        </LinkButton>
        <Button type="submit" loading={submitting} loadingLabel={messages.common.saving}>
          {messages.common.save}
        </Button>
      </div>
    </form>
  );
}
