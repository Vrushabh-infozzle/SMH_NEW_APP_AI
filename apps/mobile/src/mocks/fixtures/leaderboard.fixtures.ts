import type { LeaderboardDto } from '@/features/leaderboard/data/dto/leaderboard.dto';

const avatar = (n: number) => `https://i.pravatar.cc/200?img=${n}`;

export const leaderboardFixture: LeaderboardDto = {
  entries: [
    { rank: 1, name: 'Aurora V.', avatar: avatar(5), points: 4820, is_me: false },
    { rank: 2, name: 'Leo M.', avatar: avatar(12), points: 4310, is_me: false },
    { rank: 3, name: 'Amara R.', avatar: avatar(32), points: 3960, is_me: false },
    { rank: 4, name: 'Sky T.', avatar: avatar(15), points: 3540, is_me: false },
    { rank: 5, name: 'Nova B.', avatar: avatar(20), points: 3120, is_me: false },
    { rank: 6, name: 'Elias K.', avatar: avatar(33), points: 2890, is_me: false },
    { rank: 7, name: 'Mira S.', avatar: avatar(47), points: 2660, is_me: false },
    { rank: 8, name: 'Theo R.', avatar: avatar(51), points: 2410, is_me: false },
    { rank: 12, name: 'You', avatar: avatar(8), points: 2140, is_me: true },
  ],
};
