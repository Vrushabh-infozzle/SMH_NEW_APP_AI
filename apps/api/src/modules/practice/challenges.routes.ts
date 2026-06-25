import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { prisma } from '../../lib/prisma';
import { award } from '../../lib/coins';

const FINISH_BONUS = 500; // "Finish a challenge" earn-rule

// The single "active" challenge (one seeded). Progress is per-user.
async function activeChallenge() {
  return prisma.challenge.findFirst({ orderBy: { createdAt: 'asc' } });
}

async function toChallengeDto(challengeId: string, userId: string) {
  const ch = await prisma.challenge.findUnique({ where: { id: challengeId } });
  if (!ch) return null;
  const progress = await prisma.userChallengeProgress.findMany({
    where: { userId, challengeId, done: true },
    select: { day: true },
  });
  const doneDays = new Set(progress.map((p) => p.day));
  const days = Array.from({ length: ch.totalDays }, (_, i) => ({ day: i + 1, done: doneDays.has(i + 1) }));
  return {
    id: ch.id,
    title: ch.title,
    description: ch.description,
    total_days: ch.totalDays,
    current_day: doneDays.size,
    days,
    rewards: Array.isArray(ch.rewards) ? ch.rewards : [],
  };
}

export async function challengesRoutes(app: FastifyInstance) {
  app.get('/challenges/active', { preHandler: requireAuth }, async (req, reply) => {
    const ch = await activeChallenge();
    if (!ch) return reply.status(404).send({ message: 'No active challenge' });
    return toChallengeDto(ch.id, req.authUser!.id);
  });

  app.get('/challenges/active/days/:day', { preHandler: requireAuth }, async (req, reply) => {
    const ch = await activeChallenge();
    if (!ch) return reply.status(404).send({ message: 'No active challenge' });
    const day = Number((req.params as { day: string }).day);
    if (!Number.isInteger(day) || day < 1 || day > ch.totalDays)
      return reply.status(404).send({ message: 'Day not found' });
    const cd = await prisma.challengeDay.findUnique({
      where: { challengeId_day: { challengeId: ch.id, day } },
    });
    if (!cd) return reply.status(404).send({ message: 'Day not found' });
    const items = (Array.isArray(cd.items) ? cd.items : []) as Array<Record<string, unknown>>;
    return {
      day: cd.day,
      challenge_title: cd.challengeTitle,
      title: cd.title,
      subtitle: cd.subtitle,
      coins_reward: cd.coinsReward,
      items: items.map((it) => ({
        id: String(it.id ?? ''),
        title: String(it.title ?? ''),
        meta: String(it.meta ?? ''),
        image: String(it.image ?? ''),
        done: false,
      })),
    };
  });

  app.post('/challenges/active/days/:day/complete', { preHandler: requireAuth }, async (req, reply) => {
    const ch = await activeChallenge();
    if (!ch) return reply.status(404).send({ message: 'No active challenge' });
    const userId = req.authUser!.id;
    const day = Number((req.params as { day: string }).day);
    if (!Number.isInteger(day) || day < 1 || day > ch.totalDays)
      return reply.status(404).send({ message: 'Day not found' });

    const cd = await prisma.challengeDay.findUnique({
      where: { challengeId_day: { challengeId: ch.id, day } },
    });
    await prisma.userChallengeProgress.upsert({
      where: { userId_challengeId_day: { userId, challengeId: ch.id, day } },
      create: { userId, challengeId: ch.id, day, done: true },
      update: { done: true },
    });
    await award(userId, {
      amount: cd?.coinsReward ?? 25,
      title: 'Challenge day complete',
      detail: cd?.title ?? `Day ${day}`,
      icon: 'Trophy',
      source: 'challenge',
      sourceId: `${ch.id}:${day}`,
    });

    // Finish bonus when every day is done.
    const doneCount = await prisma.userChallengeProgress.count({
      where: { userId, challengeId: ch.id, done: true },
    });
    if (doneCount >= ch.totalDays) {
      await award(userId, {
        amount: FINISH_BONUS,
        title: 'Challenge complete',
        detail: ch.title,
        icon: 'Trophy',
        source: 'challenge_finish',
        sourceId: ch.id,
      });
    }

    return toChallengeDto(ch.id, userId);
  });
}
