import {
  DecodeError,
  expectRecord,
  readArray,
  readNumber,
  readString,
} from "@/shared/decoders/primitives";

export interface Product {
  readonly id: number;
  readonly upcCode: string;
  readonly upcDescription: string;
  readonly categoryCode: string;
  readonly subCategoryCode: string;
  readonly dateAdded: string;
  readonly updatedDate: string;
  readonly addedBy: string;
  readonly modifiedBy: string;
}

export interface ProductPage {
  readonly items: Product[];
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
}

export function decodeProduct(data: unknown): Product {
  const record = expectRecord(data, "el producto");
  return {
    id: readNumber(record, "id"),
    upcCode: readString(record, "upcCode"),
    upcDescription: readString(record, "upcDescription"),
    categoryCode: readString(record, "categoryCode"),
    subCategoryCode: readString(record, "subCategoryCode"),
    dateAdded: readString(record, "dateAdded"),
    updatedDate: readString(record, "updatedDate"),
    addedBy: readString(record, "addedBy"),
    modifiedBy: readString(record, "modifiedBy"),
  };
}

export function decodeProductPage(data: unknown): ProductPage {
  const record = expectRecord(data, "la página de productos");
  return {
    items: readArray(record, "items").map((item: unknown) => decodeProduct(item)),
    total: readNumber(record, "total"),
    page: readNumber(record, "page"),
    pageSize: readNumber(record, "pageSize"),
  };
}

export function decodeUpcExists(data: unknown): boolean {
  const record = expectRecord(data, "la verificación del UPC");
  const exists = record["exists"];
  if (typeof exists !== "boolean") {
    throw new DecodeError("El campo exists debe ser verdadero o falso.");
  }
  return exists;
}

export function displayName(product: Product): string {
  return product.upcDescription.trim() === "" ? product.upcCode : product.upcDescription;
}
