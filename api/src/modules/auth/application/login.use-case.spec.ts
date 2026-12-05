import { InvalidCredentialsError } from '../domain/auth.errors';
import type { PasswordHasher } from '../domain/password-hasher';
import type { TokenService } from '../domain/token.service';
import type { AuthenticatedUser, NewUser, User } from '../domain/user';
import type { UserRepository } from '../domain/user.repository';
import { LoginUseCase } from './login.use-case';

class FakeHasher implements PasswordHasher {
  hash(plain: string): Promise<string> {
    return Promise.resolve(`hashed:${plain}`);
  }

  matches(plain: string, hash: string): Promise<boolean> {
    return Promise.resolve(hash === `hashed:${plain}`);
  }
}

class FakeTokens implements TokenService {
  sign(user: AuthenticatedUser): Promise<string> {
    return Promise.resolve(`token-for-${user.username}-${user.role}`);
  }

  verify(): Promise<AuthenticatedUser> {
    return Promise.reject(new Error('no se usa en estas pruebas'));
  }
}

class FakeUsers implements UserRepository {
  private readonly users: User[] = [
    {
      id: 7,
      username: 'admin@prueba.local',
      passwordHash: 'hashed:Admin123!',
      role: 'admin',
    },
  ];

  findByUsername(username: string): Promise<User | null> {
    return Promise.resolve(
      this.users.find((user) => user.username === username) ?? null,
    );
  }

  upsert(user: NewUser): Promise<void> {
    this.users.push({ id: this.users.length + 1, ...user });
    return Promise.resolve();
  }
}

function buildUseCase(): LoginUseCase {
  return new LoginUseCase(new FakeUsers(), new FakeHasher(), new FakeTokens());
}

async function captureError(
  promise: Promise<unknown>,
): Promise<Error | undefined> {
  try {
    await promise;
    return undefined;
  } catch (error: unknown) {
    return error instanceof Error ? error : undefined;
  }
}

describe('LoginUseCase', () => {
  it('devuelve el token y el rol con credenciales válidas', async () => {
    const view = await buildUseCase().execute({
      username: 'admin@prueba.local',
      password: 'Admin123!',
    });
    expect(view).toEqual({
      accessToken: 'token-for-admin@prueba.local-admin',
      username: 'admin@prueba.local',
      role: 'admin',
    });
  });

  it('rechaza una contraseña incorrecta', async () => {
    await expect(
      buildUseCase().execute({
        username: 'admin@prueba.local',
        password: 'mala',
      }),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  it('usa el mismo mensaje cuando el usuario no existe y cuando la contraseña falla', async () => {
    const wrongPassword = await captureError(
      buildUseCase().execute({
        username: 'admin@prueba.local',
        password: 'mala',
      }),
    );
    const unknownUser = await captureError(
      buildUseCase().execute({
        username: 'nadie@prueba.local',
        password: 'Admin123!',
      }),
    );
    expect(wrongPassword).toBeInstanceOf(InvalidCredentialsError);
    expect(unknownUser).toBeInstanceOf(InvalidCredentialsError);
    expect(wrongPassword?.message).toBe(unknownUser?.message);
  });
});
