import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { NewUser, User } from '../domain/user';
import type { UserRepository } from '../domain/user.repository';
import { toDomainUser } from './user.mapper';
import { UserOrmEntity } from './user.orm-entity';

@Injectable()
export class TypeOrmUserRepository implements UserRepository {
  constructor(
    @InjectRepository(UserOrmEntity)
    private readonly users: Repository<UserOrmEntity>,
  ) {}

  async findByUsername(username: string): Promise<User | null> {
    const entity = await this.users.findOne({ where: { username } });
    return entity ? toDomainUser(entity) : null;
  }

  async upsert(user: NewUser): Promise<void> {
    await this.users.upsert(
      {
        username: user.username,
        passwordHash: user.passwordHash,
        role: user.role,
      },
      ['username'],
    );
  }
}
