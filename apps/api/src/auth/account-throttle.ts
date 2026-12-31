import { ExecutionContext, SetMetadata } from '@nestjs/common';
import { ThrottlerOptions } from '@nestjs/throttler';

const KEY = 'limitPerAccount';

/** Route qui reçoit un e-mail et qu'on ne doit pas pouvoir essayer sans fin. */
export const LimitPerAccount = () => SetMetadata(KEY, true);

/**
 * 10 essais par minute pour un même e-mail depuis une même adresse IP, en plus
 * de la limite globale : des collègues derrière la même connexion ne se bloquent
 * pas entre eux.
 */
export const accountThrottler: ThrottlerOptions = {
  name: 'account',
  ttl: 60_000,
  limit: 10,
  skipIf: (context: ExecutionContext) =>
    !Reflect.getMetadata(KEY, context.getHandler()),
  getTracker: (request) => {
    const email: unknown = request.body?.email;
    const account = typeof email === 'string' ? email.trim().toLowerCase() : '';
    return `${request.ip}|${account}`;
  },
};
