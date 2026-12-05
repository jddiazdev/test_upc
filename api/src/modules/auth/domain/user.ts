import type { Role } from './role';

export interface User {
  readonly id: number;
  readonly username: string;
  readonly passwordHash: string;
  readonly role: Role;
}

export interface NewUser {
  readonly username: string;
  readonly passwordHash: string;
  readonly role: Role;
}

export interface AuthenticatedUser {
  readonly userId: number;
  readonly username: string;
  readonly role: Role;
}
