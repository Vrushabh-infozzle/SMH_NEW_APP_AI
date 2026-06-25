import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { prisma } from '../../lib/prisma';
import { award, getBalance } from '../../lib/coins';
import { cmsWellness, cmsFindWellness, toWellnessItemDto } from '../../lib/cms';

const WELLNESS_COINS = 20; // a finished workout/yoga session

export async function wellnessRoutes(app: FastifyInstance) {
  const list = (kind: 'exercise' | 'yoga') => async () => {
    const items = (await cmsWellness()).filter((w) => (w.kind === 'yoga' ? 'yoga' : 'exercise') === kind);
    return { items: items.map(toWellnessItemDto) };
  };

  app.get('/wellness/exercises', { preHandler: requireAuth }, list('exercise'));
  app.get('/wellness/yoga', { preHandler: requireAuth }, list('yoga'));

  // Finish a wellness session → record (Postgres) + award coins. Item looked up from the CMS.
  app.post('/wellness/:id/complete', { preHandler: requireAuth }, async (req, reply) => {
    const userId = req.authUser!.id;
    const { id } = req.params as { id: string };
    const item = await cmsFindWellness(id);
    if (!item) return reply.status(404).send({ message: 'Wellness item not found' });

    const session = await prisma.practiceSession.create({
      data: { userId, contentId: id, kind: 'wellness', durationSec: 0, coinsEarned: WELLNESS_COINS },
    });
    await award(userId, {
      amount: WELLNESS_COINS,
      title: 'Workout complete',
      detail: item.title,
      icon: 'Activity',
      source: 'wellness',
      sourceId: session.id,
    });
    const balance = await getBalance(userId);
    return {
      session_id: session.id,
      coins_earned: WELLNESS_COINS,
      balance,
      eyebrow: 'DAILY PRACTICE',
      title: 'Session complete',
      message: `You finished “${item.title}.” The work compounds.`,
    };
  });
}
