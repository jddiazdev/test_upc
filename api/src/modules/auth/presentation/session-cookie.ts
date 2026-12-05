import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Request, Response } from 'express';
import type { Env } from '../../../shared/infrastructure/config/env';

const COOKIE_NAME = 'upc_session';

function decode(value: string): string | undefined {
  try {
    return decodeURIComponent(value);
  } catch {
    return undefined;
  }
}

@Injectable()
export class SessionCookie {
  constructor(private readonly config: ConfigService<Env, true>) {}

  write(response: Response, token: string): void {
    const maxAgeSeconds = this.config.get('JWT_EXPIRES_IN_SECONDS', {
      infer: true,
    });
    response.cookie(COOKIE_NAME, token, {
      ...this.baseOptions(),
      maxAge: maxAgeSeconds * 1000,
    });
  }

  clear(response: Response): void {
    response.clearCookie(COOKIE_NAME, this.baseOptions());
  }

  read(request: Request): string | undefined {
    const header = request.headers.cookie;
    if (!header) {
      return undefined;
    }
    for (const part of header.split(';')) {
      const separator = part.indexOf('=');
      if (separator === -1) {
        continue;
      }
      if (part.slice(0, separator).trim() === COOKIE_NAME) {
        return decode(part.slice(separator + 1).trim());
      }
    }
    return undefined;
  }

  private baseOptions(): CookieOptions {
    return {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.config.get('COOKIE_SECURE', { infer: true }),
      path: '/',
    };
  }
}
