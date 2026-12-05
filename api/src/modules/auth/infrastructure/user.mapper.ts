import type { User } from '../domain/user';
import type { UserOrmEntity } from './user.orm-entity';

export function toDomainUser(entity: UserOrmEntity): User {
  return {
    id: entity.id,
    username: entity.username,
    passwordHash: entity.passwordHash,
    role: entity.role,
  };
}
