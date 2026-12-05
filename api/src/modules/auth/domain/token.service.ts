import type { AuthenticatedUser } from './user';

export interface TokenService {
  sign(user: AuthenticatedUser): Promise<string>;
  verify(token: string): Promise<AuthenticatedUser>;
}

export const TOKEN_SERVICE = Symbol('TOKEN_SERVICE');
