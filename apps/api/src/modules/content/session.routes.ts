import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { prisma } from '../../lib/prisma';
import { award, getBalance } from '../../lib/coins';
import { withIdempotency } from '../../lib/idempotency';
import { cmsFindMeditation } from '../../lib/cms';

// "Finish a meditation" reward (mirrors the /coins/earn-rules amount). F3.6.
const MEDITATION_COINS = 20;

export async function sessionRoutes(app: FastifyInstance) {
  // Mark a meditation/track complete → record the session + award coins (server-authoritative).
  // Idempotent on the `Idempotency-Key` header so a retry of the same completion can't double-award.
  app.post('/content/:id/complete', { preHandler: requireAuth }, async (req, reply) => {
    const userId = req.authUser!.id;
    const { id } = req.params as { id: string };
    const body = (req.body ?? {}) as { duration_sec?: number };
    const idemKey = (req.headers['idempotency-key'] as string | undefined) || undefined;

    const content = await cmsFindMeditation(id);
    if (!content) return reply.status(404).send({ message: 'Content not found' });

    const result = await withIdempotency(idemKey, 'session_complete', async () => {
      const durationSec = Math.max(0, Math.trunc(body.duration_sec ?? 0));
      const session = await prisma.practiceSession.create({
        data: { userId, contentId: id, kind: content.type ?? 'meditation', durationSec, coinsEarned: MEDITATION_COINS },
      });
      // The new session id anchors the ledger entry's idempotency (one award per session row).
      await award(userId, {
        amount: MEDITATION_COINS,
        title: 'Meditation finished',
        detail: content.title,
        icon: 'Sparkles',
        source: 'session_complete',
        sourceId: session.id,
      });
      const balance = await getBalance(userId);
      return {
        session_id: session.id,
        coins_earned: MEDITATION_COINS,
        balance,
        eyebrow: 'DAILY PRACTICE',
        title: 'Session complete',
        message: `You finished “${content.title}.” The work compounds.`,
      };
    });

    return result;
  });
}
