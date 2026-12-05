import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { InvalidTokenError } from '../domain/auth.errors';
import type { AuthenticatedUser } from '../domain/user';
import type { AuthenticatedRequest } from './authenticated-request';

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedUser => {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!request.user) {
      throw new InvalidTokenError();
    }
    return request.user;
  },
);
