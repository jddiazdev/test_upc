import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InvalidTokenError } from '../domain/auth.errors';
import { isRole } from '../domain/role';
import type { TokenService } from '../domain/token.service';
import type { AuthenticatedUser } from '../domain/user';

function toAuthenticatedUser(
  payload: Record<string, unknown>,
): AuthenticatedUser {
  const { sub, username, role } = payload;
  const userId = Number(sub);
  if (
    !Number.isInteger(userId) ||
    typeof username !== 'string' ||
    !isRole(role)
  ) {
    throw new InvalidTokenError();
  }
  return { userId, username, role };
}

@Injectable()
export class JwtTokenService implements TokenService {
  constructor(private readonly jwt: JwtService) {}

  sign(user: AuthenticatedUser): Promise<string> {
    return this.jwt.signAsync({
      sub: String(user.userId),
      username: user.username,
      role: user.role,
    });
  }

  async verify(token: string): Promise<AuthenticatedUser> {
    try {
      const payload =
        await this.jwt.verifyAsync<Record<string, unknown>>(token);
      return toAuthenticatedUser(payload);
    } catch (error: unknown) {
      if (error instanceof InvalidTokenError) {
        throw error;
      }
      throw new InvalidTokenError();
    }
  }
}
