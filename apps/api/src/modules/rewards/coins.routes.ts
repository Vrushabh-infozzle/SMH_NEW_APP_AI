import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { prisma } from '../../lib/prisma';
import { COIN_CURRENCY, getBalance, getWeeklyEarned, formatWhen } from '../../lib/coins';

// How to earn — presentation copy + the canonical award amounts the completion flows grant.
const EARN_RULES = [
  { icon: 'CheckCircle2', title: 'Complete a daily ritual', detail: 'Any tracked habit', coins: 15 },
  { icon: 'Activity', title: 'Morning stretch', detail: 'Once per day', coins: 10 },
  { icon: 'Sparkles', title: 'Finish a meditation', detail: 'Any length', coins: 20 },
  { icon: 'BookOpen', title: 'Reading', detail: '10 minutes', coins: 10 },
  { icon: 'HeartHandshake', title: 'Gratitude practice', detail: 'Daily reflection', coins: 10 },
  { icon: 'Trophy', title: 'Finish a challenge', detail: 'Complete all days', coins: 500 },
];

// Distinct calendar days the user has earned on — a stand-in "Day N" until streaks land (F6.2).
function distinctDays(dates: Date[]): number {
  const keys = new Set(dates.map((d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`));
  return keys.size;
}

export async function coinsRoutes(app: FastifyInstance) {
  // Wallet — balance + this-week earnings (CoinWalletDto).
  app.get('/coins/wallet', { preHandler: requireAuth }, async (req) => {
    const userId = req.authUser!.id;
    const [balance, weekly_earned] = await Promise.all([getBalance(userId), getWeeklyEarned(userId)]);
    return { balance, currency: COIN_CURRENCY, weekly_earned };
  });

  // History — newest first (CoinHistoryDto).
  app.get('/coins/history', { preHandler: requireAuth }, async (req) => {
    const rows = await prisma.coinLedger.findMany({
      where: { userId: req.authUser!.id },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return {
      transactions: rows.map((r) => ({
        id: r.id,
        title: r.title,
        detail: r.detail,
        when: formatWhen(r.createdAt),
        amount: Math.abs(r.amount),
        kind: r.kind === 'spend' ? 'spend' : 'earn',
        icon: r.icon,
      })),
    };
  });

  // Earn rules — static (EarnRulesDto).
  app.get('/coins/earn-rules', { preHandler: requireAuth }, async () => ({ rules: EARN_RULES }));

  // Day-complete summary card (DayCompleteDto) — derived from today's real earnings.
  app.get('/coins/day-complete', { preHandler: requireAuth }, async (req) => {
    const userId = req.authUser!.id;
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [todayAgg, earnDates] = await Promise.all([
      prisma.coinLedger.aggregate({
        where: { userId, amount: { gt: 0 }, createdAt: { gte: startOfToday } },
        _sum: { amount: true },
      }),
      prisma.coinLedger.findMany({
        where: { userId, amount: { gt: 0 } },
        select: { createdAt: true },
      }),
    ]);

    const day = distinctDays(earnDates.map((e) => e.createdAt));
    return {
      eyebrow: 'DAILY PRACTICE',
      title: day > 0 ? `Day ${day} complete` : 'Welcome',
      message: 'You showed up for yourself today. The work compounds.',
      coins_earned: todayAgg._sum.amount ?? 0,
    };
  });
}
