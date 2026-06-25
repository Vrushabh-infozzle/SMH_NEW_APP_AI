import type { FastifyInstance } from 'fastify';
import { requireAuth } from '../../plugins/auth-guard';
import { getBalance } from '../../lib/coins';

// Seeded community board; the requester is merged in with their live points (coin balance).
const BOARD = [
  { name: 'Aurora V.', avatar: 'https://i.pravatar.cc/200?img=5', points: 4820 },
  { name: 'Leo M.', avatar: 'https://i.pravatar.cc/200?img=12', points: 4310 },
  { name: 'Amara R.', avatar: 'https://i.pravatar.cc/200?img=32', points: 3960 },
  { name: 'Sky T.', avatar: 'https://i.pravatar.cc/200?img=15', points: 3540 },
  { name: 'Nova B.', avatar: 'https://i.pravatar.cc/200?img=20', points: 3120 },
  { name: 'Elias K.', avatar: 'https://i.pravatar.cc/200?img=33', points: 2890 },
  { name: 'Mira S.', avatar: 'https://i.pravatar.cc/200?img=47', points: 2660 },
  { name: 'Theo R.', avatar: 'https://i.pravatar.cc/200?img=51', points: 2410 },
];

export async function leaderboardRoutes(app: FastifyInstance) {
  app.get('/leaderboard', { preHandler: requireAuth }, async (req) => {
    const user = req.authUser!;
    const points = await getBalance(user.id);
    const me = {
      name: user.name?.split(' ')[0] ? `${user.name.split(' ')[0]} (You)` : 'You',
      avatar: user.image || 'https://i.pravatar.cc/200?img=8',
      points,
      isMe: true,
    };
    const merged = [...BOARD.map((b) => ({ ...b, isMe: false })), me].sort((a, b) => b.points - a.points);
    return {
      entries: merged.map((e, i) => ({
        rank: i + 1,
        name: e.name,
        avatar: e.avatar,
        points: e.points,
        is_me: e.isMe,
      })),
    };
  });
}
