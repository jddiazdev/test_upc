import type { Role } from '../domain/role';
import type { AuthenticatedUser } from '../domain/user';

export interface SessionView {
  readonly username: string;
  readonly role: Role;
}

export function toSessionView(user: AuthenticatedUser): SessionView {
  return { username: user.username, role: user.role };
}
