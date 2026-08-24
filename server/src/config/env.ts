import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  PORT: z.coerce.number().default(5000),
  CLIENT_URL: z.string().default('http://localhost:3000'),
  CRON_SECRET: z.string().optional(),
  EMAIL_HOST: z.string().optional(),
  EMAIL_PORT: z.coerce.number().default(587),
  EMAIL_USER: z.string().optional(),
  EMAIL_PASS: z.string().optional(),
  EMAIL_FROM: z.string().default('noreply@financetracker.dev'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const fieldErrors = parsed.error.flatten().fieldErrors;
  console.error('❌ Invalid environment variables:');
  console.error(JSON.stringify(fieldErrors, null, 2));
  console.error(
    'Available env keys:',
    Object.keys(process.env).filter((k) => !k.includes('SECRET') && !k.includes('PASSWORD')),
  );
  // Throw rather than process.exit: on serverless, exiting mid-init produces an
  // opaque FUNCTION_INVOCATION_FAILED with no message in the logs.
  throw new Error(`Invalid environment variables: ${Object.keys(fieldErrors).join(', ')}`);
}

export const env = parsed.data;
console.log('✅ Environment validated. PORT:', parsed.data.PORT);
