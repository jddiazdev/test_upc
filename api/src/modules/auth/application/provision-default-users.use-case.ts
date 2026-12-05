import { Inject, Injectable } from '@nestjs/common';
import {
  PASSWORD_HASHER,
  type PasswordHasher,
} from '../domain/password-hasher';
import type { Role } from '../domain/role';
import {
  USER_REPOSITORY,
  type UserRepository,
} from '../domain/user.repository';

interface DefaultUser {
  readonly username: string;
  readonly password: string;
  readonly role: Role;
}

const DEFAULT_USERS: readonly DefaultUser[] = [
  { username: 'admin@prueba.local', password: 'Admin123!', role: 'admin' },
  {
    username: 'manager@prueba.local',
    password: 'Manager123!',
    role: 'manager',
  },
];

@Injectable()
export class ProvisionDefaultUsersUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(PASSWORD_HASHER) private readonly hasher: PasswordHasher,
  ) {}

  async execute(): Promise<string[]> {
    for (const user of DEFAULT_USERS) {
      const passwordHash = await this.hasher.hash(user.password);
      await this.users.upsert({
        username: user.username,
        passwordHash,
        role: user.role,
      });
    }
    return DEFAULT_USERS.map((user) => user.username);
  }
}
