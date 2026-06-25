import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { cmsFindMeditation, medId } from '../../lib/cms';

function durationToSec(d: string): number {
  const p = d.split(':').map(Number);
  if (p.length === 2) return (p[0] ?? 0) * 60 + (p[1] ?? 0);
  if (p.length === 3) return (p[0] ?? 0) * 3600 + (p[1] ?? 0) * 60 + (p[2] ?? 0);
  return 0;
}

export async function playerRoutes(app: FastifyInstance) {
  // F3.5 — resolve a playable track from the CMS. (Signed/expiring URL for premium = follow-up.)
  app.get('/tracks/:id', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const m = await cmsFindMeditation(id);
    if (!m) return reply.status(404).send({ message: 'Track not found' });
    return {
      id: medId(m),
      kicker: m.kicker || 'Meditation',
      title: m.title,
      subtitle: m.author || 'Star Magic',
      artwork: m.imageUrl || '',
      audio_url: m.audioUrl || '',
      duration_sec: durationToSec(m.duration || '0:00'),
    };
  });
}
