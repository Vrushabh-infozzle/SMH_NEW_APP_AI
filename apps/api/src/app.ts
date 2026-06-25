import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import { env } from './env';
import { registerSeerWs } from './modules/ai/seer.ws';
import { registerErrorHandler } from './plugins/error';
import { registerSecurity } from './plugins/security';
import { registerRateLimit } from './plugins/rate-limit';
import { registerBetterAuth } from './plugins/better-auth';
import { healthRoutes } from './modules/health/health.route';
import { authRoutes } from './modules/auth/auth.routes';
import { profileRoutes } from './modules/profile/profile.routes';
import { contentRoutes } from './modules/content/content.routes';
import { playerRoutes } from './modules/content/player.routes';
import { sessionRoutes } from './modules/content/session.routes';
import { wellnessRoutes } from './modules/content/wellness.routes';
import { blogRoutes } from './modules/content/blog.routes';
import { supportRoutes } from './modules/support/support.routes';
import { homeRoutes } from './modules/home/home.routes';
import { coinsRoutes } from './modules/rewards/coins.routes';
import { breathRoutes } from './modules/practice/breath.routes';
import { habitsRoutes } from './modules/practice/habits.routes';
import { challengesRoutes } from './modules/practice/challenges.routes';
import { nutritionRoutes } from './modules/practice/nutrition.routes';
import { playlistRoutes } from './modules/library/playlist.routes';
import { leaderboardRoutes } from './modules/engagement/leaderboard.routes';
import { eventsRoutes } from './modules/commerce/events.routes';
import { ordersRoutes } from './modules/commerce/orders.routes';
import { coursesRoutes } from './modules/commerce/courses.routes';
import { paymentsRoutes } from './modules/commerce/payments.routes';
import { communityRoutes } from './modules/community/community.routes';

export async function buildApp() {
  const app = Fastify({
    trustProxy: true,
    logger:
      env.NODE_ENV === 'development'
        ? {
            level: env.LOG_LEVEL,
            transport: {
              target: 'pino-pretty',
              options: { translateTime: 'HH:MM:ss', ignore: 'pid,hostname' },
            },
          }
        : { level: env.LOG_LEVEL },
  });

  registerErrorHandler(app);
  await registerSecurity(app);
  await registerRateLimit(app);
  await registerBetterAuth(app); // Better Auth native endpoints at /api/auth/*
  await app.register(websocket);
  await registerSeerWs(app); // The Seer streaming socket at /api/v1/ai/seer
  await app.register(healthRoutes);

  // App-facing API (the mobile app's contract) at /api/v1/*
  await app.register(
    async (v1) => {
      await v1.register(authRoutes);
      await v1.register(profileRoutes);
      await v1.register(contentRoutes);
      await v1.register(playerRoutes);
      await v1.register(sessionRoutes);
      await v1.register(wellnessRoutes);
      await v1.register(blogRoutes);
      await v1.register(supportRoutes);
      await v1.register(homeRoutes);
      await v1.register(coinsRoutes);
      await v1.register(breathRoutes);
      await v1.register(habitsRoutes);
      await v1.register(challengesRoutes);
      await v1.register(nutritionRoutes);
      await v1.register(playlistRoutes);
      await v1.register(leaderboardRoutes);
      await v1.register(eventsRoutes);
      await v1.register(ordersRoutes);
      await v1.register(coursesRoutes);
      await v1.register(paymentsRoutes);
      await v1.register(communityRoutes);
    },
    { prefix: '/api/v1' },
  );

  return app;
}
