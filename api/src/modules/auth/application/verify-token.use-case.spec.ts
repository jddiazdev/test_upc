import { InvalidTokenError } from '../domain/auth.errors';
import type { TokenService } from '../domain/token.service';
import type { AuthenticatedUser } from '../domain/user';
import { VerifyTokenUseCase } from './verify-token.use-case';

const USER: AuthenticatedUser = { userId: 1, username: 'a', role: 'admin' };

class FakeTokens implements TokenService {
  readonly verified: string[] = [];

  sign(): Promise<string> {
    return Promise.resolve('unused');
  }

  verify(token: string): Promise<AuthenticatedUser> {
    this.verified.push(token);
    return token.startsWith('valid')
      ? Promise.resolve(USER)
      : Promise.reject(new InvalidTokenError());
  }
}

function build(): { useCase: VerifyTokenUseCase; tokens: FakeTokens } {
  const tokens = new FakeTokens();
  return { useCase: new VerifyTokenUseCase(tokens), tokens };
}

describe('VerifyTokenUseCase', () => {
  it('acepta el token de la cookie cuando no hay cabecera Authorization', async () => {
    const { useCase, tokens } = build();
    const user = await useCase.execute({
      authorizationHeader: undefined,
      cookieToken: 'valid-cookie',
    });
    expect(user).toEqual(USER);
    expect(tokens.verified).toEqual(['valid-cookie']);
  });

  it('acepta un token Bearer', async () => {
    const { useCase } = build();
    const user = await useCase.execute({
      authorizationHeader: 'Bearer valid-header',
      cookieToken: undefined,
    });
    expect(user).toEqual(USER);
  });

  it('da prioridad a la cabecera Authorization sobre la cookie', async () => {
    const { useCase, tokens } = build();
    await useCase.execute({
      authorizationHeader: 'Bearer valid-header',
      cookieToken: 'valid-cookie',
    });
    expect(tokens.verified).toEqual(['valid-header']);
  });

  it('rechaza una cabecera con esquema distinto de Bearer', async () => {
    const { useCase } = build();
    await expect(
      useCase.execute({
        authorizationHeader: 'Basic abc',
        cookieToken: 'valid-cookie',
      }),
    ).rejects.toBeInstanceOf(InvalidTokenError);
  });

  it('rechaza cuando no llega ningún token', async () => {
    const { useCase } = build();
    await expect(
      useCase.execute({
        authorizationHeader: undefined,
        cookieToken: undefined,
      }),
    ).rejects.toBeInstanceOf(InvalidTokenError);
  });
});
