import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { toProfileDto, type AuthUser } from '../../lib/dto';
import { prisma } from '../../lib/prisma';
import { auth } from '../../lib/auth';
import { getBalance } from '../../lib/coins';
import { dateKey, streakFrom, relativeShort } from '../../lib/dates';

export async function profileRoutes(app: FastifyInstance) {
  app.get('/me', { preHandler: requireAuth }, async (req) => {
    const userId = req.authUser!.id;
    const [coins, agg, habitDates, sessionDates, challengeDates] = await Promise.all([
      getBalance(userId),
      prisma.practiceSession.aggregate({ where: { userId }, _count: { _all: true }, _sum: { durationSec: true } }),
      prisma.habitLog.findMany({ where: { userId, done: true }, select: { logDate: true } }),
      prisma.practiceSession.findMany({ where: { userId }, select: { completedAt: true } }),
      prisma.userChallengeProgress.findMany({ where: { userId, done: true }, select: { completedAt: true } }),
    ]);
    const sessions = agg._count._all;
    const minutes = Math.round((agg._sum.durationSec ?? 0) / 60);
    // F5.5 streak engine — consecutive days with ANY tracked activity (habit/practice/challenge).
    const activity = new Set<string>();
    habitDates.forEach((h) => activity.add(h.logDate));
    sessionDates.forEach((s) => activity.add(dateKey(s.completedAt)));
    challengeDates.forEach((c) => activity.add(dateKey(c.completedAt)));
    const streak = streakFrom(activity);
    return toProfileDto(req.authUser!, { coins, sessions, minutes, streak });
  });

  app.put('/me', { preHandler: requireAuth }, async (req) => {
    const { name, phone } = (req.body ?? {}) as { name?: string; phone?: string };
    const updated = await prisma.user.update({
      where: { id: req.authUser!.id },
      data: { ...(name ? { name } : {}), ...(phone ? { phone } : {}) },
    });
    return toProfileDto(updated as unknown as AuthUser);
  });

  app.post('/me/change-password', { preHandler: requireAuth }, async (req, reply) => {
    const { current_password, new_password } = (req.body ?? {}) as {
      current_password?: string;
      new_password?: string;
    };
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
    try {
      await auth.api.changePassword({
        body: { currentPassword: current_password ?? '', newPassword: new_password ?? '' },
        headers,
      });
    } catch {
      return reply.status(422).send({ message: 'Could not change password' });
    }
    return reply.status(204).send();
  });

  app.delete('/me', { preHandler: requireAuth }, async (req, reply) => {
    await prisma.user.delete({ where: { id: req.authUser!.id } });
    return reply.status(204).send();
  });

  // Notifications (F10) — newest first, relative time labels.
  app.get('/notifications', { preHandler: requireAuth }, async (req) => {
    const rows = await prisma.notification.findMany({
      where: { userId: req.authUser!.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return {
      notifications: rows.map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body,
        time: relativeShort(n.createdAt),
        icon: n.icon,
        read: n.read,
      })),
    };
  });
}
