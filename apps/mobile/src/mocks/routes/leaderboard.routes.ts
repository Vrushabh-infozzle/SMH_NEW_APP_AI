import { type Route, path } from './types';
import { leaderboardFixture } from '../fixtures/leaderboard.fixtures';

export const leaderboardRoutes: Route[] = [
  {
    method: 'GET',
    pattern: path('/leaderboard'),
    handle: () => ({ data: leaderboardFixture }),
  },
];
