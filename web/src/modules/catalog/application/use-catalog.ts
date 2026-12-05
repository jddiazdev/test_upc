import { useAsyncData, type AsyncResult } from "@/shared/utils/use-async-data";
import type { Category, Subcategory } from "../domain/catalog";
import * as catalogApi from "../infrastructure/catalog-api";

export function useCategories(token: string): AsyncResult<Category[]> {
  return useAsyncData(() => catalogApi.listCategories(token), "categories");
}

export function useSubcategories(
  token: string,
  categoryCode: string,
): AsyncResult<Subcategory[]> {
  const loader =
    categoryCode === ""
      ? null
      : () => catalogApi.listSubcategories(token, categoryCode);
  return useAsyncData(loader, `subcategories:${categoryCode}`);
}
