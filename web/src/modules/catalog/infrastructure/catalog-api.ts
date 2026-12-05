import { apiRequest } from "@/shared/http/http-client";
import {
  decodeCategories,
  decodeSubcategories,
  type Category,
  type Subcategory,
} from "../domain/catalog";

export function listCategories(token: string): Promise<Category[]> {
  return apiRequest({ path: "/categories", token, decode: decodeCategories });
}

export function listSubcategories(
  token: string,
  categoryCode: string,
): Promise<Subcategory[]> {
  return apiRequest({
    path: `/categories/${encodeURIComponent(categoryCode)}/subcategories`,
    token,
    decode: decodeSubcategories,
  });
}
