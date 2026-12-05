import { useAsyncData, type AsyncResult } from "@/shared/utils/use-async-data";
import type { Product, ProductPage } from "../domain/product";
import * as productsApi from "../infrastructure/products-api";
import type { ProductListQuery } from "../infrastructure/products-api";

export function useProductList(
  token: string,
  query: ProductListQuery,
): AsyncResult<ProductPage> {
  return useAsyncData(
    () => productsApi.listProducts(token, query),
    `products:${query.page}:${query.pageSize}:${query.search}`,
  );
}

export function useProduct(token: string, id: number): AsyncResult<Product> {
  return useAsyncData(() => productsApi.getProduct(token, id), `product:${id}`);
}
