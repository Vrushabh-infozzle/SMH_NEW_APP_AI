import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import {
  cmsCategories,
  cmsMeditations,
  cmsFindMeditation,
  toContentItemDto,
  toContentDetailDto,
} from '../../lib/cms';

const catKey = (m: { category?: unknown }) =>
  m.category && typeof m.category === 'object' ? (m.category as { key?: string; title?: string }) : undefined;

// The app uses friendlier category slugs than the CMS keys — normalise them here.
const CATEGORY_ALIAS: Record<string, string> = {
  meditations: 'meditation',
  meditation: 'meditation',
  light: 'light-language',
  'light-language': 'light-language',
  teachings: 'teaching',
  teaching: 'teaching',
  mystery: 'teaching',
  healing: 'healing',
  'high-vibration': 'high-vibration',
};

export async function contentRoutes(app: FastifyInstance) {
  // Categories (+ live meditation counts) — authored in Payload CMS (F3.1).
  app.get('/categories', { preHandler: requireAuth }, async () => {
    const [cats, meds] = await Promise.all([cmsCategories(), cmsMeditations()]);
    const counts = new Map<string, number>();
    for (const m of meds) {
      const k = catKey(m)?.key;
      if (k) counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    return {
      categories: cats.map((c) => ({
        id: c.key,
        title: c.title,
        icon: c.icon || 'Sparkles',
        image: c.imageUrl || '',
        count: counts.get(c.key) ?? 0,
      })),
    };
  });

  app.get('/content', { preHandler: requireAuth }, async (req) => {
    const { category } = req.query as { category?: string };
    const membership = req.authUser!.membership;
    let meds = await cmsMeditations();
    if (category) {
      const want = CATEGORY_ALIAS[category.toLowerCase()] ?? category;
      meds = meds.filter((m) => {
        const c = catKey(m);
        return c?.key === want || c?.key === category || c?.title === category;
      });
    }
    return { content: meds.map((m) => toContentItemDto(m, membership)) };
  });

  app.get('/content/:id', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const m = await cmsFindMeditation(id);
    if (!m) return reply.status(404).send({ message: 'Content not found' });
    return toContentDetailDto(m, req.authUser!.membership);
  });

  app.get('/meditations', { preHandler: requireAuth }, async (req) => {
    const membership = req.authUser!.membership;
    const meds = (await cmsMeditations()).filter((m) => m.type === 'meditation');
    return { content: meds.map((m) => toContentItemDto(m, membership)) };
  });
}
