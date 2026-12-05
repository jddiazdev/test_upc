import { apiRequest } from "@/shared/http/http-client";
import type { ProductFormValues } from "../domain/product-form";
import {
  decodeProduct,
  decodeProductPage,
  decodeUpcExists,
  type Product,
  type ProductPage,
} from "../domain/product";

export interface ProductListQuery {
  readonly page: number;
  readonly pageSize: number;
  readonly search: string;
}

function toBody(values: ProductFormValues): ProductFormValues {
  return {
    upcCode: values.upcCode.trim(),
    upcDescription: values.upcDescription.trim(),
    categoryCode: values.categoryCode,
    subCategoryCode: values.subCategoryCode,
  };
}

export function listProducts(token: string, query: ProductListQuery): Promise<ProductPage> {
  return apiRequest({
    path: "/products",
    token,
    query: { page: query.page, pageSize: query.pageSize, search: query.search.trim() },
    decode: decodeProductPage,
  });
}

export function getProduct(token: string, id: number): Promise<Product> {
  return apiRequest({ path: `/products/${id}`, token, decode: decodeProduct });
}

export function createProduct(token: string, values: ProductFormValues): Promise<Product> {
  return apiRequest({
    method: "POST",
    path: "/products",
    token,
    body: toBody(values),
    decode: decodeProduct,
  });
}

export function updateProduct(
  token: string,
  id: number,
  values: ProductFormValues,
): Promise<Product> {
  return apiRequest({
    method: "PUT",
    path: `/products/${id}`,
    token,
    body: toBody(values),
    decode: decodeProduct,
  });
}

export function deleteProduct(token: string, id: number): Promise<void> {
  return apiRequest({
    method: "DELETE",
    path: `/products/${id}`,
    token,
    decode: () => undefined,
  });
}

export function upcCodeExists(
  token: string,
  upcCode: string,
  excludeId: number | undefined,
): Promise<boolean> {
  return apiRequest({
    path: "/products/exists",
    token,
    query: { upcCode: upcCode.trim(), excludeId },
    decode: decodeUpcExists,
  });
}
