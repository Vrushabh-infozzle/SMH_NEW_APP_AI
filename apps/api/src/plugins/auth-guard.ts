import type { FastifyReply, FastifyRequest } from 'fastify';
import { getSession } from '../lib/session';
import type { AuthUser } from '../lib/dto';

declare module 'fastify' {
  interface FastifyRequest {
    authUser?: AuthUser;
  }
}

/** preHandler: require a valid session; attaches req.authUser. */
export async function requireAuth(req: FastifyRequest, reply: FastifyReply) {
  const s = await getSession(req);
  if (!s?.user) return reply.status(401).send({ message: 'Unauthorized' });
  req.authUser = s.user as AuthUser;
}

const RANK: Record<string, number> = { guest: 0, free: 0, lite: 1, core: 2, infinity: 2 };

/** preHandler factory: require membership ≥ min tier (server-authoritative). */
export function requireTier(min: 'free' | 'lite' | 'core') {
  return async (req: FastifyRequest, reply: FastifyReply) => {
    const s = await getSession(req);
    if (!s?.user) return reply.status(401).send({ message: 'Unauthorized' });
    req.authUser = s.user as AuthUser;
    const tier = (s.user as AuthUser).membership ?? 'free';
    if ((RANK[tier] ?? 0) < RANK[min]!) {
      return reply.status(403).send({ message: 'Upgrade required for this feature' });
    }
  };
}
