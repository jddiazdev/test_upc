import { Inject, Injectable } from '@nestjs/common';
import { InvalidTokenError } from '../domain/auth.errors';
import { TOKEN_SERVICE, type TokenService } from '../domain/token.service';
import type { AuthenticatedUser } from '../domain/user';

@Injectable()
export class VerifyTokenUseCase {
  constructor(@Inject(TOKEN_SERVICE) private readonly tokens: TokenService) {}

  async execute(
    authorizationHeader: string | undefined,
  ): Promise<AuthenticatedUser> {
    const token = this.extractBearer(authorizationHeader);
    return this.tokens.verify(token);
  }

  private extractBearer(header: string | undefined): string {
    if (!header) {
      throw new InvalidTokenError();
    }
    const [scheme, token, ...rest] = header.split(' ');
    if (scheme !== 'Bearer' || !token || rest.length > 0) {
      throw new InvalidTokenError();
    }
    return token;
  }
}
