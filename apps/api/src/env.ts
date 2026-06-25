import { config } from 'dotenv';
import { z } from 'zod';

// Load .env for local dev (no-op in Docker where env is injected).
config();

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  HOST: z.string().default('0.0.0.0'),

  DATABASE_URL: z.string().url(),

  // Better Auth
  BETTER_AUTH_SECRET: z.string().min(16),
  BETTER_AUTH_URL: z.string().url().default('http://localhost:3000'),

  // App origins allowed to call the API (comma-separated) + the RN scheme.
  TRUSTED_ORIGINS: z.string().default('starmagic://,http://localhost:8081'),

  // Payload CMS (F3.1) — editorial content (categories/meditations/blog) is authored there.
  CMS_URL: z.string().url().default('http://localhost:3001'),

  // The Seer (Anthropic). Optional — without it the WS streams a canned reply.
  ANTHROPIC_API_KEY: z.string().optional(),
  ANTHROPIC_MODEL: z.string().default('claude-sonnet-4-6'),

  // Social login (optional in Phase 0)
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  APPLE_CLIENT_ID: z.string().optional(),
  APPLE_CLIENT_SECRET: z.string().optional(),

  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  // Fail fast with a readable message (don't boot with a broken config).
  console.error('❌ Invalid environment:\n', z.treeifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === 'production';
