import { z } from 'zod';

/**
 * Runtime-validated environment. Importing this module anywhere will throw a
 * descriptive error at boot/build time if a required variable is missing or
 * malformed — failing fast instead of at the first 500 in production.
 */
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  NEXT_PUBLIC_SITE_URL: z.string().url(),
  NEXT_PUBLIC_SITE_NAME: z.string().min(1).default('Apex Template'),

  DATABASE_URL: z.string().url(),
  DIRECT_DATABASE_URL: z.string().url().optional(),
  DATABASE_REPLICA_URL: z.string().url().or(z.literal('')).optional(),

  UPSTASH_REDIS_REST_URL: z.string().url().or(z.literal('')).optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().or(z.literal('')).optional(),

  AUTH_SECRET: z.string().min(16, 'AUTH_SECRET must be at least 16 chars'),
  REVALIDATE_SECRET: z.string().min(8),

  NEXT_PUBLIC_SENTRY_DSN: z.string().url().or(z.literal('')).optional(),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  // Surface every problem at once rather than one-by-one.
  const issues = parsed.error.issues
    .map((i) => `  • ${i.path.join('.')}: ${i.message}`)
    .join('\n');
  throw new Error(`Invalid environment variables:\n${issues}`);
}

export const env = parsed.data;
