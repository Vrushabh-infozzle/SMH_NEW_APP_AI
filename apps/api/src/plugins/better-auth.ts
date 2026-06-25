import type { FastifyInstance } from 'fastify';
import { auth } from '../lib/auth';

/**
 * Mount Better Auth at /api/auth/*. We rebuild a web-standard Request from Fastify's parsed
 * request (so the default JSON body parser still works for the rest of the API) and feed it
 * to `auth.handler`, then stream the Response back.
 */
export async function registerBetterAuth(app: FastifyInstance) {
  app.route({
    method: ['GET', 'POST'],
    url: '/api/auth/*',
    handler: async (request, reply) => {
      const url = new URL(request.url, `${request.protocol}://${request.headers.host}`);

      const headers = new Headers();
      for (const [key, value] of Object.entries(request.headers)) {
        if (typeof value === 'string') headers.append(key, value);
        else if (Array.isArray(value)) value.forEach((v) => headers.append(key, v));
      }

      const req = new Request(url.toString(), {
        method: request.method,
        headers,
        body:
          request.method !== 'GET' && request.body
            ? JSON.stringify(request.body)
            : undefined,
      });

      const res = await auth.handler(req);
      reply.status(res.status);
      res.headers.forEach((value, key) => reply.header(key, value));
      reply.send(res.body ? await res.text() : null);
    },
  });
}
