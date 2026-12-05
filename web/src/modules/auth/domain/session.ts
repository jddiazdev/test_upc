import {
  expectRecord,
  readString,
  DecodeError,
} from "@/shared/decoders/primitives";

export type Role = "admin" | "manager";

export interface Session {
  readonly username: string;
  readonly role: Role;
}

export function isRole(value: unknown): value is Role {
  return value === "admin" || value === "manager";
}

export function canManageProducts(role: Role): boolean {
  return role === "admin";
}

export function decodeSession(data: unknown): Session {
  const record = expectRecord(data, "la sesión");
  const role = record["role"];
  if (!isRole(role)) {
    throw new DecodeError("El rol de la sesión no es válido.");
  }
  return {
    username: readString(record, "username"),
    role,
  };
}
