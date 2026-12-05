import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { LoginUseCase, type LoginView } from '../application/login.use-case';
import { LoginDto } from './login.dto';
import { Public } from './public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly login: LoginUseCase) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  signIn(@Body() body: LoginDto): Promise<LoginView> {
    return this.login.execute({
      username: body.username,
      password: body.password,
    });
  }
}
