import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/config/database', async () => {
  const { createFakePrisma } = await import('./helpers/fakePrisma');
  return { prisma: createFakePrisma() };
});

const { default: app } = await import('../src/app');

describe('auth rate limit', () => {
  it('allows 10 sign-in attempts per window, then answers 429', async () => {
    const attempt = () =>
      request(app).post('/api/v1/auth/login').send({ email: 'guess@example.com', password: 'guess' });

    for (let i = 0; i < 10; i++) {
      expect((await attempt()).status).toBe(401);
    }

    const blocked = await attempt();
    expect(blocked.status).toBe(429);
    expect(blocked.body.message).toBe('Too many requests, please try again later');
  });

  it('does not rate-limit token refresh', async () => {
    for (let i = 0; i < 12; i++) {
      expect((await request(app).post('/api/v1/auth/refresh')).status).toBe(401);
    }
  });
});
