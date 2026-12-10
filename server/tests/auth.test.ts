import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FakePrisma } from './helpers/fakePrisma';

vi.mock('../src/config/database', async () => {
  const { createFakePrisma } = await import('./helpers/fakePrisma');
  return { prisma: createFakePrisma() };
});

const { default: app } = await import('../src/app');
const { authLimiter } = await import('../src/middleware/rateLimiter');
const db = (await import('../src/config/database')).prisma as unknown as FakePrisma;

const alex = { name: 'Alex Doe', email: 'alex@example.com', password: 'correct-horse-1' };

/** The `refreshToken=…` pair from a response's Set-Cookie header, ready to send back. */
function refreshCookie(res: request.Response) {
  const cookies = ([] as string[]).concat(res.headers['set-cookie'] ?? []);
  const cookie = cookies.find((c) => c.startsWith('refreshToken='));
  if (!cookie) throw new Error('No refreshToken cookie set');
  return { pair: cookie.split(';')[0], attributes: cookie };
}

async function registerAlex() {
  return request(app).post('/api/v1/auth/register').send(alex);
}

// Supertest connects from loopback; clear its rate-limit bucket so attempts made
// by earlier tests don't count against later ones (the limit has its own test).
beforeEach(async () => {
  db.reset();
  await Promise.all(['::ffff:127.0.0.1', '127.0.0.1', '::1'].map((ip) => authLimiter.resetKey(ip)));
});

describe('POST /auth/register', () => {
  it('creates the user, returns an access token and sets an httpOnly refresh cookie', async () => {
    const res = await registerAlex();

    expect(res.status).toBe(201);
    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(res.body.user).toEqual({ id: expect.any(String), email: alex.email, name: alex.name });
    expect(refreshCookie(res).attributes).toMatch(/HttpOnly/i);
  });

  it('stores a bcrypt hash, never the plain password', async () => {
    await registerAlex();

    const stored = db.users[0];
    expect(stored.passwordHash).not.toBe(alex.password);
    expect(stored.passwordHash).toMatch(/^\$2[aby]\$12\$/);
  });

  it('rejects an email that is already registered', async () => {
    await registerAlex();
    const res = await registerAlex();

    expect(res.status).toBe(409);
    expect(res.body.message).toBe('Email already in use');
  });

  it('returns field errors for invalid input', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'A', email: 'not-an-email', password: 'short' });

    expect(res.status).toBe(400);
    expect(Object.keys(res.body.errors).sort()).toEqual(['email', 'name', 'password']);
  });
});

describe('POST /auth/login', () => {
  it('signs in with the right password', async () => {
    await registerAlex();
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: alex.email, password: alex.password });

    expect(res.status).toBe(200);
    expect(res.body.accessToken).toEqual(expect.any(String));
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    await registerAlex();
    const wrongPassword = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: alex.email, password: 'wrong-password' });
    const unknownEmail = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'nobody@example.com', password: alex.password });

    for (const res of [wrongPassword, unknownEmail]) {
      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Invalid credentials');
    }
  });
});

describe('GET /auth/me', () => {
  it('requires an access token', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
  });

  it('rejects a token that was not signed by the server', async () => {
    const res = await request(app).get('/api/v1/auth/me').set('Authorization', 'Bearer forged.token.value');
    expect(res.status).toBe(401);
  });

  it('returns the profile without the password hash', async () => {
    const { body } = await registerAlex();
    const res = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${body.accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.email).toBe(alex.email);
    expect(res.body).not.toHaveProperty('passwordHash');
  });
});

describe('POST /auth/refresh', () => {
  it('requires the refresh cookie', async () => {
    const res = await request(app).post('/api/v1/auth/refresh');
    expect(res.status).toBe(401);
  });

  it('issues a new access token and rotates the refresh token', async () => {
    const registered = await registerAlex();
    const original = refreshCookie(registered).pair;

    const res = await request(app).post('/api/v1/auth/refresh').set('Cookie', original);

    expect(res.status).toBe(200);
    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(refreshCookie(res).pair).not.toBe(original);
    expect(db.refreshTokens).toHaveLength(1);
  });

  it('accepts each refresh token only once', async () => {
    const registered = await registerAlex();
    const original = refreshCookie(registered).pair;

    await request(app).post('/api/v1/auth/refresh').set('Cookie', original).expect(200);
    const replay = await request(app).post('/api/v1/auth/refresh').set('Cookie', original);

    expect(replay.status).toBe(401);
  });

  it('rejects a refresh token past its stored expiry', async () => {
    const registered = await registerAlex();
    db.refreshTokens[0].expiresAt = new Date(Date.now() - 1000);

    const res = await request(app).post('/api/v1/auth/refresh').set('Cookie', refreshCookie(registered).pair);

    expect(res.status).toBe(401);
  });

  it('keeps sessions on two devices separate when they sign in at the same moment', async () => {
    await registerAlex();
    const login = () =>
      request(app).post('/api/v1/auth/login').send({ email: alex.email, password: alex.password });

    const [phone, laptop] = await Promise.all([login(), login()]);

    expect(phone.status).toBe(200);
    expect(laptop.status).toBe(200);
    expect(refreshCookie(phone).pair).not.toBe(refreshCookie(laptop).pair);
  });
});

describe('POST /auth/logout', () => {
  it('revokes the refresh token so it cannot be used again', async () => {
    const registered = await registerAlex();
    const cookie = refreshCookie(registered).pair;

    await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${registered.body.accessToken}`)
      .set('Cookie', cookie)
      .expect(200);

    expect(db.refreshTokens).toHaveLength(0);
    const res = await request(app).post('/api/v1/auth/refresh').set('Cookie', cookie);
    expect(res.status).toBe(401);
  });
});
