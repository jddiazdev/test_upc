import type { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';
import {
  InsufficientRoleError,
  InvalidTokenError,
} from '../domain/auth.errors';
import type { Role } from '../domain/role';
import type { AuthenticatedUser } from '../domain/user';
import { RolesGuard } from './roles.guard';

function buildContext(user: AuthenticatedUser | undefined): ExecutionContext {
  return new ExecutionContextHost([{ user }], RolesGuard, () => undefined);
}

function buildGuard(allowedRoles: Role[] | undefined): RolesGuard {
  const reflector = new Reflector();
  jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(allowedRoles);
  return new RolesGuard(reflector);
}

const admin: AuthenticatedUser = { userId: 1, username: 'a', role: 'admin' };
const manager: AuthenticatedUser = {
  userId: 2,
  username: 'm',
  role: 'manager',
};

describe('RolesGuard', () => {
  it('permite cualquier usuario autenticado si el endpoint no exige roles', () => {
    expect(buildGuard(undefined).canActivate(buildContext(manager))).toBe(true);
  });

  it('permite al admin una acción reservada a admin', () => {
    expect(buildGuard(['admin']).canActivate(buildContext(admin))).toBe(true);
  });

  it('responde 403 al manager en una acción reservada a admin', () => {
    expect(() =>
      buildGuard(['admin']).canActivate(buildContext(manager)),
    ).toThrow(InsufficientRoleError);
  });

  it('responde 401 si no hay usuario autenticado', () => {
    expect(() =>
      buildGuard(['admin']).canActivate(buildContext(undefined)),
    ).toThrow(InvalidTokenError);
  });
});
