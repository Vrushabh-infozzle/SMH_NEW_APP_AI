import type { FastifyRequest } from 'fastify';
import { auth } from './auth';

/** Resolve the Better Auth session from a Fastify request (Bearer token, via the bearer plugin). */
export async function getSession(req: FastifyRequest) {
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (typeof value === 'string') headers.set(key, value);
    else if (Array.isArray(value)) headers.set(key, value.join(','));
  }
  return auth.api.getSession({ headers });
}
