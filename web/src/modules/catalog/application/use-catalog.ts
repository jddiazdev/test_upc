import { useAsyncData, type AsyncResult } from "@/shared/utils/use-async-data";
import type { Category, Subcategory } from "../domain/catalog";
import * as catalogApi from "../infrastructure/catalog-api";

export function useCategories(): AsyncResult<Category[]> {
  return useAsyncData(() => catalogApi.listCategories(), "categories");
}

export function useSubcategories(categoryCode: string): AsyncResult<Subcategory[]> {
  const loader =
    categoryCode === ""
      ? null
      : () => catalogApi.listSubcategories(categoryCode);
  return useAsyncData(loader, `subcategories:${categoryCode}`);
}
