import type { FastifyInstance } from 'fastify';
import { ZodError } from 'zod';

/**
 * Normalize every error into `{ message }` + status, matching the app's AppError mapping:
 * 401/403→auth · 404→notFound · 422→validation · 5xx→server.
 */
export function registerErrorHandler(app: FastifyInstance) {
  app.setErrorHandler((err, req, reply) => {
    if (err instanceof ZodError) {
      return reply.status(422).send({ message: 'Validation failed', issues: err.issues });
    }
    const e = err as { statusCode?: number; message?: string };
    const status = e.statusCode ?? 500;
    if (status >= 500) req.log.error({ err }, 'unhandled error');
    return reply
      .status(status)
      .send({ message: status >= 500 ? 'Something went wrong' : (e.message ?? 'Error') });
  });

  app.setNotFoundHandler((req, reply) => {
    reply.status(404).send({ message: `Not found: ${req.method} ${req.url}` });
  });
}
