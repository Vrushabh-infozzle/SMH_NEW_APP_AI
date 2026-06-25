import { ok, err } from '@starmagic/shared';
import { AppError, type AppResult } from '@/core/errors/app-error';
import type { LeaderboardRepository } from '../../domain/repositories/leaderboard.repository';
import type { LeaderboardEntry } from '../../domain/entities/leaderboard-entry';
import { LeaderboardRemoteDataSource } from '../datasources/leaderboard.remote';
import { toLeaderboardEntry } from '../mappers/leaderboard.mapper';

export class LeaderboardRepositoryImpl implements LeaderboardRepository {
  constructor(private readonly remote: LeaderboardRemoteDataSource) {}

  async getLeaderboard(): Promise<AppResult<LeaderboardEntry[]>> {
    try {
      return ok((await this.remote.getLeaderboard()).map(toLeaderboardEntry));
    } catch (e) {
      return err(AppError.from(e));
    }
  }
}
