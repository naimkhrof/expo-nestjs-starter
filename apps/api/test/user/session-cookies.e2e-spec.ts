import { describe, expect, it } from '@jest/globals';
import request from 'supertest';
import { ADMIN_EMAIL, ADMIN_PASSWORD, APP_URL } from '../utils/constants';

const login = '/api/v1/auth/email/login';
const me = '/api/v1/auth/me';
const refresh = '/api/v1/auth/refresh';
const credentials = { email: ADMIN_EMAIL, password: ADMIN_PASSWORD };

describe('Session in cookies', () => {
  const cookieMode = () =>
    request.agent(APP_URL).set('X-Session-Mode', 'cookie');
  const cookiesOf = (response: request.Response) =>
    (response.headers['set-cookie'] ?? []) as unknown as string[];

  it('should hide tokens from the response and protect the cookies', async () => {
    const response = await cookieMode().post(login).send(credentials);
    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe(ADMIN_EMAIL);
    expect(response.body).not.toHaveProperty('token');
    expect(response.body).not.toHaveProperty('refreshToken');

    const cookies = cookiesOf(response);
    expect(cookies).toHaveLength(2);
    for (const cookie of cookies) {
      expect(cookie).toContain('HttpOnly');
      expect(cookie).toContain('SameSite=Strict');
    }
    expect(cookies[1]).toContain('Path=/api/v1/auth;');
  });

  it('should keep tokens in the response and set no cookie by default', async () => {
    const response = await request(APP_URL).post(login).send(credentials);
    expect(response.body.token).toBeDefined();
    expect(response.body.refreshToken).toBeDefined();
    expect(cookiesOf(response)).toEqual([]);
  });

  it('should ignore cookies sent without the header', async () => {
    const response = await cookieMode().post(login).send(credentials);
    const cookie = cookiesOf(response).map((value) => value.split(';')[0]);
    const send = (method: 'get' | 'post', path: string) =>
      request(APP_URL)[method](path).set('Cookie', cookie.join('; '));

    expect((await send('get', me)).status).toBe(401);
    expect((await send('post', refresh)).status).toBe(401);
    const withHeader = send('get', me).set('X-Session-Mode', 'cookie');
    expect((await withHeader).status).toBe(200);
  });

  it('should renew once per cookie, then close the session', async () => {
    const agent = cookieMode();
    const first = await agent.post(login).send(credentials);
    const old = cookiesOf(first).map((value) => value.split(';')[0]);

    const renewed = await agent.post(refresh);
    expect(renewed.status).toBe(200);
    expect(renewed.body).not.toHaveProperty('refreshToken');
    const replay = request(APP_URL)
      .post(refresh)
      .set({ 'X-Session-Mode': 'cookie', Cookie: old.join('; ') });
    expect((await replay).status).toBe(401);
    expect((await agent.get(me)).status).toBe(200);

    expect((await agent.post('/api/v1/auth/logout')).status).toBe(204);
    expect((await agent.get(me)).status).toBe(401);
    expect((await agent.post(refresh)).status).toBe(401);
  });

  it('should only allow the configured origins to send the header', async () => {
    const preflight = (origin: string) =>
      request(APP_URL).options(me).set({
        Origin: origin,
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'x-session-mode',
      });
    const allowed = await preflight('http://localhost:8090');
    expect(allowed.headers).toMatchObject({
      'access-control-allow-origin': 'http://localhost:8090',
      'access-control-allow-credentials': 'true',
      'access-control-allow-headers': 'x-session-mode',
    });
    const refused = await preflight('https://example.org');
    expect(refused.headers).not.toHaveProperty('access-control-allow-origin');
  });
});

describe('Login attempts', () => {
  const attempt = (path: string, email: string) =>
    request(APP_URL).post(path).send({ email, password: 'wrong-password' });

  it.each([login, '/api/v1/auth/forgot/password'])(
    'should block the 11th try on one account, not on the others: %s',
    async (path) => {
      const email = `blocked.${Date.now()}@example.com`;
      for (let i = 0; i < 10; i++) {
        expect((await attempt(path, email)).status).toBe(422);
      }
      expect((await attempt(path, email)).status).toBe(429);
      expect((await attempt(path, email.toUpperCase())).status).toBe(429);
      expect((await attempt(path, `other.${email}`)).status).toBe(422);
    },
  );
});
