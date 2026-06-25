import type { LeaderboardEntryDto } from '../dto/leaderboard.dto';
import type { LeaderboardEntry } from '../../domain/entities/leaderboard-entry';

export const toLeaderboardEntry = (d: LeaderboardEntryDto): LeaderboardEntry => ({
  rank: d.rank,
  name: d.name,
  avatar: d.avatar,
  points: d.points,
  isMe: d.is_me,
});
