import type { AppResult } from '@/core/errors/app-error';
import type { LeaderboardEntry } from '../entities/leaderboard-entry';

export interface LeaderboardRepository {
  getLeaderboard(): Promise<AppResult<LeaderboardEntry[]>>;
}
