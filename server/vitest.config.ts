import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // env.ts validates process.env at import time, so tests provide a complete,
    // fake environment. VERCEL=1 stops it from loading a developer's local .env.
    env: {
      NODE_ENV: 'test',
      VERCEL: '1',
      DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
      JWT_ACCESS_SECRET: 'test-access-secret-0123456789abcdef',
      JWT_REFRESH_SECRET: 'test-refresh-secret-0123456789abcdef',
      CLIENT_URL: 'http://localhost:3000',
      CRON_SECRET: 'test-cron-secret',
    },
    // Keep request logs and env banners out of test output.
    silent: 'passed-only',
  },
});
