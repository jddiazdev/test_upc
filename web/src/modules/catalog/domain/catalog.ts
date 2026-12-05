import { expectRecord, readString } from "@/shared/decoders/primitives";

export interface Category {
  readonly code: string;
}

export interface Subcategory {
  readonly code: string;
  readonly categoryCode: string;
}

function decodeList<T>(data: unknown, decodeItem: (item: unknown) => T): T[] {
  if (!Array.isArray(data)) {
    throw new Error("Se esperaba una lista.");
  }
  return data.map((item: unknown) => decodeItem(item));
}

export function decodeCategories(data: unknown): Category[] {
  return decodeList(data, (item) => ({
    code: readString(expectRecord(item, "la categoría"), "code"),
  }));
}

export function decodeSubcategories(data: unknown): Subcategory[] {
  return decodeList(data, (item) => {
    const record = expectRecord(item, "la subcategoría");
    return {
      code: readString(record, "code"),
      categoryCode: readString(record, "categoryCode"),
    };
  });
}
