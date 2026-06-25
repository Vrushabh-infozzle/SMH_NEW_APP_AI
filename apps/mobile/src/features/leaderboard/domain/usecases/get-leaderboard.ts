import type { LeaderboardRepository } from '../repositories/leaderboard.repository';

export const getLeaderboard = (repo: LeaderboardRepository) => repo.getLeaderboard();
