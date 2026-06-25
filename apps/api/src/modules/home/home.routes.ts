import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { toAppMembership } from '../../lib/dto';
import { getBalance } from '../../lib/coins';
import { cmsMeditations, medId } from '../../lib/cms';

const catTitle = (c: unknown): string =>
  c && typeof c === 'object' ? ((c as { title?: string }).title ?? 'Meditation') : 'Meditation';

export async function homeRoutes(app: FastifyInstance) {
  app.get('/home/feed', { preHandler: requireAuth }, async (req) => {
    const user = req.authUser!;
    const [items, magicCoins] = await Promise.all([cmsMeditations(), getBalance(user.id)]);

    const f = items.find((i) => i.featured) ?? items[0];
    const featured = f
      ? {
          id: medId(f),
          kicker: f.kicker || 'Featured',
          title: f.title,
          subtitle: catTitle(f.category),
          duration: f.duration || '',
          live: false,
          image: f.imageUrl || 'https://picsum.photos/seed/smh-featured/900/700',
        }
      : {
          id: '0',
          kicker: 'Featured',
          title: 'Welcome to Star Magic',
          subtitle: 'Begin your journey',
          duration: '',
          live: false,
          image: 'https://picsum.photos/seed/smh-featured/900/700',
        };

    return {
      greeting_name: (user.name ?? 'friend').split(' ')[0],
      stats: {
        member: toAppMembership(user.membership) === 'infinity' ? 'Infinity Member' : 'Free Member',
        magic_score: 0, // F6.2 (gamification score — separate from coins)
        magic_coins: magicCoins,
      },
      featured,
      continue: null, // F3.5 playback progress
      upcoming_live: [], // F9.7 live calls
      recommended: items
        .filter((i) => medId(i) !== featured.id)
        .slice(0, 4)
        .map((i) => ({
          id: medId(i),
          kicker: i.kicker || 'Practice',
          title: i.title,
          meta: i.duration || '',
          image: i.imageUrl || 'https://picsum.photos/seed/smh-rec/400/400',
        })),
      active_challenge: null, // F5.3 challenges
    };
  });
}
