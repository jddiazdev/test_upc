import { useAsyncData, type AsyncResult } from "@/shared/utils/use-async-data";
import type { Product, ProductPage } from "../domain/product";
import * as productsApi from "../infrastructure/products-api";
import type { ProductListQuery } from "../infrastructure/products-api";

export function useProductList(
  query: ProductListQuery,
): AsyncResult<ProductPage> {
  return useAsyncData(
    () => productsApi.listProducts(query),
    `products:${query.page}:${query.pageSize}:${query.search}`,
  );
}

export function useProduct(id: number): AsyncResult<Product> {
  return useAsyncData(() => productsApi.getProduct(id), `product:${id}`);
}
