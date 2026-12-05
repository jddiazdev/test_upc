import { Injectable } from '@nestjs/common';
import type { AuthenticatedUser } from '../domain/user';
import { toSessionView, type SessionView } from './session.view';

@Injectable()
export class GetSessionUseCase {
  execute(user: AuthenticatedUser): SessionView {
    return toSessionView(user);
  }
}
