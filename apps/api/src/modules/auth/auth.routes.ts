import type { FastifyInstance } from 'fastify';
import { auth } from '../../lib/auth';
import { getSession } from '../../lib/session';
import { toSessionDto, type AuthUser } from '../../lib/dto';

type SignInResult = { token: string; user: AuthUser };

/**
 * App-facing auth (mounted at /api/v1). Wraps Better Auth's server API and returns the mobile
 * app's exact SessionDto. The app sends the access_token as `Authorization: Bearer`.
 */
export async function authRoutes(app: FastifyInstance) {
  app.post('/auth/login', async (req, reply) => {
    const { email, password } = (req.body ?? {}) as { email?: string; password?: string };
    if (!email || !password) return reply.status(422).send({ message: 'Email and password required' });
    try {
      const res = (await auth.api.signInEmail({ body: { email, password } })) as SignInResult;
      return toSessionDto(res.token, res.user);
    } catch {
      return reply.status(401).send({ message: 'Invalid email or password' });
    }
  });

  app.post('/auth/register', async (req, reply) => {
    const { name, email, password } = (req.body ?? {}) as {
      name?: string;
      email?: string;
      password?: string;
    };
    if (!name || !email || !password) {
      return reply.status(422).send({ message: 'Name, email and password required' });
    }
    try {
      const res = (await auth.api.signUpEmail({ body: { name, email, password } })) as SignInResult;
      return toSessionDto(res.token, res.user);
    } catch (e) {
      return reply.status(422).send({ message: (e as { message?: string }).message ?? 'Could not register' });
    }
  });

  // F1.1 — guest / anonymous session.
  app.post('/auth/guest', async (_req, reply) => {
    const res = (await auth.api.signInAnonymous()) as SignInResult | null;
    if (!res) return reply.status(500).send({ message: 'Could not start guest session' });
    return toSessionDto(res.token, res.user);
  });

  // F1.5 — re-issue from the current session.
  app.post('/auth/refresh', async (req, reply) => {
    const s = await getSession(req);
    if (!s?.session || !s.user) return reply.status(401).send({ message: 'Unauthorized' });
    return toSessionDto((s.session as { token: string }).token, s.user as AuthUser);
  });

  // OTP / reset stubbed for Phase 1 (no SMTP/SMS yet — wire providers in a later flow).
  app.post('/auth/forgot-password', async () => ({ ok: true }));
  app.post('/auth/verify-otp', async () => ({ ok: true }));
  app.post('/auth/resend-otp', async () => ({ ok: true }));
}
