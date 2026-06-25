import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { prisma } from '../../lib/prisma';
import { award } from '../../lib/coins';

// Breath practices (F5.1). Static config — the four-phase rhythm (seconds) + display chrome.
// Mirrors the app's BreathPresetDto exactly (snake_case pattern fields).
const cover = (seed: string) => `https://picsum.photos/seed/${seed}/800/800`;

const BREATH_PRESETS = [
  {
    id: 'pyramid',
    name: 'Pyramid',
    title: 'Pyramid Breathing',
    description: 'Rhythmic 12-9-6-3 breath to focus and center.',
    icon: 'Triangle',
    pattern: { inhale_sec: 12, hold_sec: 9, exhale_sec: 6, hold_after_sec: 3, cycles: 6 },
    accent: '#b8862f',
    image: cover('starmagic-breath-pyramid'),
  },
  {
    id: 'fire',
    name: 'Fire',
    title: 'Fire Breathing',
    description: 'Rapid breath to ignite and clear stagnant energy.',
    icon: 'Flame',
    pattern: { inhale_sec: 2, hold_sec: 0, exhale_sec: 2, hold_after_sec: 0, cycles: 20 },
    accent: '#e0533d',
    image: cover('starmagic-breath-fire'),
  },
  {
    id: 'dna',
    name: 'DNA',
    title: 'DNA Breathing',
    description: 'Spiral breathing for deep cellular renewal.',
    icon: 'Dna',
    pattern: { inhale_sec: 5, hold_sec: 2, exhale_sec: 7, hold_after_sec: 0, cycles: 8 },
    accent: '#3a8a86',
    image: cover('starmagic-breath-dna'),
  },
  {
    id: 'pineal',
    name: 'Pineal',
    title: 'Pineal Gland Activation',
    description: 'Awaken the third eye and inner sight.',
    icon: 'Eye',
    pattern: { inhale_sec: 4, hold_sec: 7, exhale_sec: 8, hold_after_sec: 4, cycles: 7 },
    accent: '#6abe3d',
    image: cover('starmagic-breath-pineal'),
  },
  {
    id: 'custom',
    name: 'Custom',
    title: 'Custom Timer',
    description: 'Design your own breath routine from scratch.',
    icon: 'Timer',
    pattern: { inhale_sec: 4, hold_sec: 4, exhale_sec: 4, hold_after_sec: 4, cycles: 8 },
    accent: '#b8862f',
    image: cover('starmagic-breath-custom'),
  },
];

const BREATH_COINS = 15; // a completed breath practice (a "daily ritual")

export async function breathRoutes(app: FastifyInstance) {
  app.get('/breath/presets', { preHandler: requireAuth }, async () => ({ presets: BREATH_PRESETS }));

  app.get('/breath/presets/:id', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const preset = BREATH_PRESETS.find((p) => p.id === id);
    if (!preset) return reply.status(404).send({ message: 'Preset not found' });
    return preset;
  });

  // Log a completed breath session → record a PracticeSession (kind 'breath') + award coins.
  app.post('/breath/sessions', { preHandler: requireAuth }, async (req) => {
    const userId = req.authUser!.id;
    const body = (req.body ?? {}) as {
      preset_id?: string;
      cycles_completed?: number;
      total_cycles?: number;
      duration_sec?: number;
      completed_at?: string;
    };
    const presetId = body.preset_id ?? 'pyramid';
    const durationSec = Math.max(0, Math.trunc(body.duration_sec ?? 0));
    const preset = BREATH_PRESETS.find((p) => p.id === presetId);

    const session = await prisma.practiceSession.create({
      data: { userId, contentId: presetId, kind: 'breath', durationSec, coinsEarned: BREATH_COINS },
    });
    await award(userId, {
      amount: BREATH_COINS,
      title: 'Breath session complete',
      detail: preset?.title ?? 'Breath practice',
      icon: 'Wind',
      source: 'breath_session',
      sourceId: session.id,
    });

    return { id: session.id, preset_id: presetId, duration_sec: durationSec };
  });
}
