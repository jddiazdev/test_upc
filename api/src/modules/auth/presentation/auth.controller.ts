import { Body, Controller, Get, HttpCode, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { GetSessionUseCase } from '../application/get-session.use-case';
import { LoginUseCase, type LoginView } from '../application/login.use-case';
import type { SessionView } from '../application/session.view';
import type { AuthenticatedUser } from '../domain/user';
import { CurrentUser } from './current-user.decorator';
import { LoginDto } from './login.dto';
import { Public } from './public.decorator';
import { SessionCookie } from './session-cookie';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly login: LoginUseCase,
    private readonly getSession: GetSessionUseCase,
    private readonly sessionCookie: SessionCookie,
  ) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  async signIn(
    @Body() body: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<LoginView> {
    const view = await this.login.execute({
      username: body.username,
      password: body.password,
    });
    this.sessionCookie.write(response, view.accessToken);
    return view;
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  signOut(@Res({ passthrough: true }) response: Response): void {
    this.sessionCookie.clear(response);
  }

  @Get('me')
  me(@CurrentUser() user: AuthenticatedUser): SessionView {
    return this.getSession.execute(user);
  }
}
