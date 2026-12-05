import type { FieldErrorCode } from "@/shared/i18n/messages";
import type { Product } from "./product";

export interface ProductFormValues {
  readonly upcCode: string;
  readonly upcDescription: string;
  readonly categoryCode: string;
  readonly subCategoryCode: string;
}

export type ProductFormField = keyof ProductFormValues;

export type ProductFormErrors = Partial<Record<ProductFormField, FieldErrorCode>>;

export const EMPTY_PRODUCT_FORM: ProductFormValues = {
  upcCode: "",
  upcDescription: "",
  categoryCode: "",
  subCategoryCode: "",
};

export const PRODUCT_FORM_FIELDS: readonly ProductFormField[] = [
  "upcCode",
  "upcDescription",
  "categoryCode",
  "subCategoryCode",
];

const UPC_PATTERN = /^[0-9]{12}$/;

export function toFormValues(product: Product): ProductFormValues {
  return {
    upcCode: product.upcCode,
    upcDescription: product.upcDescription,
    categoryCode: product.categoryCode,
    subCategoryCode: product.subCategoryCode,
  };
}

export function isValidUpcCode(upcCode: string): boolean {
  return UPC_PATTERN.test(upcCode.trim());
}

export function validateProductForm(values: ProductFormValues): ProductFormErrors {
  const errors: { -readonly [K in ProductFormField]?: FieldErrorCode } = {};
  const upcCode = values.upcCode.trim();
  if (upcCode === "") {
    errors.upcCode = "required";
  } else if (!UPC_PATTERN.test(upcCode)) {
    errors.upcCode = "invalid_upc_code";
  }
  if (values.upcDescription.trim() === "") {
    errors.upcDescription = "required";
  }
  if (values.categoryCode === "") {
    errors.categoryCode = "required";
  }
  if (values.subCategoryCode === "") {
    errors.subCategoryCode = "required";
  }
  return errors;
}

export function firstInvalidField(errors: ProductFormErrors): ProductFormField | undefined {
  return PRODUCT_FORM_FIELDS.find((field) => errors[field] !== undefined);
}
