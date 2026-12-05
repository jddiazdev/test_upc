import { apiRequest } from "@/shared/http/http-client";
import {
  decodeCategories,
  decodeSubcategories,
  type Category,
  type Subcategory,
} from "../domain/catalog";

export function listCategories(): Promise<Category[]> {
  return apiRequest({ path: "/categories", decode: decodeCategories });
}

export function listSubcategories(categoryCode: string): Promise<Subcategory[]> {
  return apiRequest({
    path: `/categories/${encodeURIComponent(categoryCode)}/subcategories`,
    decode: decodeSubcategories,
  });
}
