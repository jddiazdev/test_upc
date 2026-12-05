import type { NewUser, User } from './user';

export interface UserRepository {
  findByUsername(username: string): Promise<User | null>;
  upsert(user: NewUser): Promise<void>;
}

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');
