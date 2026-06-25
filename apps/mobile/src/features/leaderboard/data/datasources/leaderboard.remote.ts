import { httpClient } from '@/core/http/client';
import { LeaderboardDtoSchema, type LeaderboardEntryDto } from '../dto/leaderboard.dto';

export class LeaderboardRemoteDataSource {
  async getLeaderboard(): Promise<LeaderboardEntryDto[]> {
    const res = await httpClient.get('/leaderboard');
    return LeaderboardDtoSchema.parse(res.data).entries;
  }
}
