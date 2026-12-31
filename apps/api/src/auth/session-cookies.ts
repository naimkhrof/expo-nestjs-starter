import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Request, Response } from 'express';
import ms from 'ms';
import { ExtractJwt } from 'passport-jwt';
import { map, Observable } from 'rxjs';
import { AllConfigType } from '../config/config.type';

/**
 * Deux façons de porter la session :
 * - par défaut (mobile) : jetons dans la réponse, renvoyés en `Authorization: Bearer` ;
 * - avec l'en-tête `X-Session-Mode: cookie` (web) : jetons en cookies `HttpOnly`,
 *   jamais visibles du JavaScript.
 *
 * Un cookie sans l'en-tête est ignoré : un autre site ne peut pas l'ajouter sans
 * l'accord de `APP_CORS_ORIGINS`, ce qui protège du CSRF.
 */
const ACCESS = 'access_token';
const REFRESH = 'refresh_token';

const isCookieMode = (request: Request) =>
  request.headers['x-session-mode'] === 'cookie';

const readCookie = (request: Request, name: string): string | null =>
  request.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1) || null;

const tokenFrom = (cookie: string) => (request: Request) =>
  isCookieMode(request)
    ? readCookie(request, cookie)
    : ExtractJwt.fromAuthHeaderAsBearerToken()(request);

export const accessTokenFrom = tokenFrom(ACCESS);
export const refreshTokenFrom = tokenFrom(REFRESH);

type Tokens = { token?: string; refreshToken?: string };

/** Sur une route qui ouvre, renouvelle ou ferme (réponse vide) la session. */
@Injectable()
export class SessionCookiesInterceptor implements NestInterceptor {
  constructor(private readonly config: ConfigService<AllConfigType>) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    if (!isCookieMode(http.getRequest<Request>())) return next.handle();
    const response = http.getResponse<Response>();

    return next.handle().pipe(
      map((body: Tokens | undefined) => {
        const { token, refreshToken, ...rest } = body ?? {};
        this.write(response, ACCESS, token);
        this.write(response, REFRESH, refreshToken);
        return body && rest;
      }),
    );
  }

  private write(response: Response, name: string, value?: string) {
    const prefix = this.config.getOrThrow('app.apiPrefix', { infer: true });
    const isRefresh = name === REFRESH;
    const options: CookieOptions = {
      httpOnly: true,
      sameSite: 'strict',
      secure:
        this.config.getOrThrow('app.nodeEnv', { infer: true }) === 'production',
      path: isRefresh ? `/${prefix}/v1/auth` : `/${prefix}`,
    };
    if (!value) {
      response.clearCookie(name, options);
      return;
    }
    const lifetime = this.config.getOrThrow(
      isRefresh ? 'auth.refreshExpires' : 'auth.expires',
      { infer: true },
    );
    response.cookie(name, value, { ...options, maxAge: ms(lifetime) });
  }
}
