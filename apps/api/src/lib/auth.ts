import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { anonymous, bearer } from 'better-auth/plugins';
import { prisma } from './prisma';
import { env } from '../env';

// Social providers only enabled when their secrets are present (Phase 0 can run without).
const socialProviders: Record<string, { clientId: string; clientSecret: string }> = {};
if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
  socialProviders.google = { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET };
}
if (env.APPLE_CLIENT_ID && env.APPLE_CLIENT_SECRET) {
  socialProviders.apple = { clientId: env.APPLE_CLIENT_ID, clientSecret: env.APPLE_CLIENT_SECRET };
}

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins: env.TRUSTED_ORIGINS.split(',')
    .map((s) => s.trim())
    .filter(Boolean),

  emailAndPassword: {
    enabled: true,
    // F1.9 (migration): keep old WordPress passwords by plugging a legacy-aware verify here.
    // See lib/legacy-password.ts — on legacy hash match, Better Auth re-hashes to scrypt.
    // password: { verify: legacyAwareVerify },
  },

  socialProviders,

  // Star Magic profile fields (map to columns on the User model).
  user: {
    additionalFields: {
      phone: { type: 'string', required: false },
      bio: { type: 'string', required: false },
      country: { type: 'string', required: false },
      city: { type: 'string', required: false },
      location: { type: 'string', required: false },
      // server-authoritative; never set from client input.
      membership: { type: 'string', required: false, defaultValue: 'free', input: false },
    },
  },

  // anonymous() = guest sessions (F1.1); bearer() = use the session token as `Authorization: Bearer`
  // (mobile has no cookies). Converts guest → real account on sign-up (F1.8).
  plugins: [anonymous(), bearer()],
});

export type Auth = typeof auth;
