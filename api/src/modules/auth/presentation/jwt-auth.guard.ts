import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { VerifyTokenUseCase } from '../application/verify-token.use-case';
import type { AuthenticatedRequest } from './authenticated-request';
import { SessionCookie } from './session-cookie';
import { IS_PUBLIC_KEY } from './public.decorator';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly verifyToken: VerifyTokenUseCase,
    private readonly sessionCookie: SessionCookie,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(
      IS_PUBLIC_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (isPublic) {
      return true;
    }
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    request.user = await this.verifyToken.execute({
      authorizationHeader: request.headers.authorization,
      cookieToken: this.sessionCookie.read(request),
    });
    return true;
  }
}
