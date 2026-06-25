import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { prisma } from '../../lib/prisma';
import { award } from '../../lib/coins';
import { todayKey, weekDateKeys, lastNDateKeys, streakFrom } from '../../lib/dates';

type HabitRow = { id: string; title: string; icon: string; frequency: string; notes: string; coinsReward: number };

async function doneKeysFor(habitId: string): Promise<Set<string>> {
  const logs = await prisma.habitLog.findMany({ where: { habitId, done: true }, select: { logDate: true } });
  return new Set(logs.map((l) => l.logDate));
}

function toHabitDto(h: HabitRow, done: Set<string>) {
  return {
    id: h.id,
    title: h.title,
    icon: h.icon,
    streak: streakFrom(done),
    done_today: done.has(todayKey()),
    week_dots: weekDateKeys().map((k) => done.has(k)),
  };
}

export async function habitsRoutes(app: FastifyInstance) {
  app.get('/habits', { preHandler: requireAuth }, async (req) => {
    const habits = await prisma.habit.findMany({
      where: { userId: req.authUser!.id },
      orderBy: { sortOrder: 'asc' },
    });
    const dtos = await Promise.all(
      habits.map(async (h) => toHabitDto(h, await doneKeysFor(h.id))),
    );
    return { habits: dtos };
  });

  app.get('/habits/:id', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const h = await prisma.habit.findFirst({ where: { id, userId: req.authUser!.id } });
    if (!h) return reply.status(404).send({ message: 'Habit not found' });
    const done = await doneKeysFor(h.id);
    const week = weekDateKeys().map((k) => done.has(k));
    const streak = streakFrom(done);
    return {
      id: h.id,
      title: h.title,
      icon: h.icon,
      frequency: h.frequency,
      streak,
      done_today: done.has(todayKey()),
      grid_days: lastNDateKeys(14).map((k) => done.has(k)),
      stats: [
        { label: 'Momentum', value: streak >= 10 ? 'Strong' : streak >= 4 ? 'Building' : 'New' },
        { label: 'This week', value: `${week.filter(Boolean).length} / 7` },
        { label: 'Coins', value: `+${h.coinsReward} / day` },
      ],
      notes: h.notes,
      coins_reward: h.coinsReward,
    };
  });

  // Toggle today's completion. done → award coins (idempotent per habit+day); undo → reverse.
  app.post('/habits/:id/toggle', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const userId = req.authUser!.id;
    const h = await prisma.habit.findFirst({ where: { id, userId } });
    if (!h) return reply.status(404).send({ message: 'Habit not found' });

    const today = todayKey();
    const existing = await prisma.habitLog.findUnique({
      where: { habitId_logDate: { habitId: id, logDate: today } },
    });
    const nowDone = !(existing?.done ?? false);
    await prisma.habitLog.upsert({
      where: { habitId_logDate: { habitId: id, logDate: today } },
      create: { habitId: id, userId, logDate: today, done: nowDone },
      update: { done: nowDone },
    });

    const sourceId = `${id}:${today}`;
    if (nowDone) {
      await award(userId, {
        amount: h.coinsReward,
        title: 'Daily ritual complete',
        detail: h.title,
        icon: h.icon,
        source: 'habit',
        sourceId,
      });
    } else {
      await prisma.coinLedger.deleteMany({ where: { userId, source: 'habit', sourceId } });
    }

    return toHabitDto(h, await doneKeysFor(id));
  });
}
