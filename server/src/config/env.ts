import dotenv from 'dotenv';
import { z } from 'zod';

// On Vercel the platform injects env vars into process.env directly. Loading a
// .env file there can only shadow them, so skip it outside local development.
if (!process.env.VERCEL) {
  dotenv.config();
}

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  PORT: z.coerce.number().default(5000),
  CLIENT_URL: z.string().min(1).default('http://localhost:3000'),
  CRON_SECRET: z.string().optional(),
  EMAIL_HOST: z.string().optional(),
  EMAIL_PORT: z.coerce.number().default(587),
  EMAIL_USER: z.string().optional(),
  EMAIL_PASS: z.string().optional(),
  EMAIL_FROM: z.string().default('noreply@financetracker.dev'),
});

// Vercel (and some CI setups) inject declared-but-unfilled variables as empty
// strings. '' satisfies z.string(), so it silently defeats .default() and
// produces confusing downstream failures — normalise it to undefined first.
const rawEnv = Object.fromEntries(
  Object.entries(process.env).map(([key, value]) => [key, value === '' ? undefined : value]),
);

const parsed = envSchema.safeParse(rawEnv);

if (!parsed.success) {
  const fieldErrors = parsed.error.flatten().fieldErrors;
  console.error('❌ Invalid environment variables:');
  console.error(JSON.stringify(fieldErrors, null, 2));
  console.error(
    'Available env keys:',
    Object.keys(process.env).filter((k) => !k.includes('SECRET') && !k.includes('PASSWORD')),
  );
  // Lengths only, never values: distinguishes "not set" from "set to empty".
  const probe = [
    'DATABASE_URL',
    'JWT_ACCESS_SECRET',
    'JWT_REFRESH_SECRET',
    'CLIENT_URL',
    'CRON_SECRET',
  ];
  console.error(
    'Value lengths:',
    JSON.stringify(
      Object.fromEntries(
        probe.map((k) => [k, process.env[k] === undefined ? 'NOT SET' : process.env[k]!.length]),
      ),
    ),
  );
  // Throw rather than process.exit: on serverless, exiting mid-init produces an
  // opaque FUNCTION_INVOCATION_FAILED with no message in the logs.
  throw new Error(`Invalid environment variables: ${Object.keys(fieldErrors).join(', ')}`);
}

export const env = parsed.data;
console.log('✅ Environment validated. PORT:', parsed.data.PORT);
