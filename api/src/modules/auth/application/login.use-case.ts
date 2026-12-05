import { Inject, Injectable } from '@nestjs/common';
import { InvalidCredentialsError } from '../domain/auth.errors';
import {
  PASSWORD_HASHER,
  type PasswordHasher,
} from '../domain/password-hasher';
import type { Role } from '../domain/role';
import { TOKEN_SERVICE, type TokenService } from '../domain/token.service';
import {
  USER_REPOSITORY,
  type UserRepository,
} from '../domain/user.repository';

export interface LoginCommand {
  readonly username: string;
  readonly password: string;
}

export interface LoginView {
  readonly accessToken: string;
  readonly username: string;
  readonly role: Role;
}

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(PASSWORD_HASHER) private readonly hasher: PasswordHasher,
    @Inject(TOKEN_SERVICE) private readonly tokens: TokenService,
  ) {}

  async execute(command: LoginCommand): Promise<LoginView> {
    const user = await this.users.findByUsername(command.username.trim());
    if (!user) {
      throw new InvalidCredentialsError();
    }
    const matches = await this.hasher.matches(
      command.password,
      user.passwordHash,
    );
    if (!matches) {
      throw new InvalidCredentialsError();
    }
    const accessToken = await this.tokens.sign({
      userId: user.id,
      username: user.username,
      role: user.role,
    });
    return { accessToken, username: user.username, role: user.role };
  }
}
