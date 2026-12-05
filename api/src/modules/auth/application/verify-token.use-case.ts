import { Inject, Injectable } from '@nestjs/common';
import { InvalidTokenError } from '../domain/auth.errors';
import { TOKEN_SERVICE, type TokenService } from '../domain/token.service';
import type { AuthenticatedUser } from '../domain/user';

export interface TokenSources {
  readonly authorizationHeader: string | undefined;
  readonly cookieToken: string | undefined;
}

@Injectable()
export class VerifyTokenUseCase {
  constructor(@Inject(TOKEN_SERVICE) private readonly tokens: TokenService) {}

  async execute(sources: TokenSources): Promise<AuthenticatedUser> {
    return this.tokens.verify(this.pickToken(sources));
  }

  private pickToken(sources: TokenSources): string {
    if (sources.authorizationHeader !== undefined) {
      return this.extractBearer(sources.authorizationHeader);
    }
    if (sources.cookieToken) {
      return sources.cookieToken;
    }
    throw new InvalidTokenError();
  }

  private extractBearer(header: string): string {
    const [scheme, token, ...rest] = header.split(' ');
    if (scheme !== 'Bearer' || !token || rest.length > 0) {
      throw new InvalidTokenError();
    }
    return token;
  }
}
