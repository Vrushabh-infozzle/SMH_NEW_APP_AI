import type { FastifyInstance } from 'fastify';
import helmet from '@fastify/helmet';
import cors from '@fastify/cors';
import { env } from '../env';

export async function registerSecurity(app: FastifyInstance) {
  await app.register(helmet, { contentSecurityPolicy: false });

  const origins = env.TRUSTED_ORIGINS.split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  await app.register(cors, {
    origin: origins.length ? origins : true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });
}
