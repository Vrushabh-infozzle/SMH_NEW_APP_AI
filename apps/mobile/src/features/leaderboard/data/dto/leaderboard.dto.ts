import { z } from 'zod';

export const LeaderboardEntryDtoSchema = z.object({
  rank: z.number(),
  name: z.string(),
  avatar: z.string(),
  points: z.number(),
  is_me: z.boolean(),
});

export const LeaderboardDtoSchema = z.object({
  entries: z.array(LeaderboardEntryDtoSchema),
});

export type LeaderboardEntryDto = z.infer<typeof LeaderboardEntryDtoSchema>;
export type LeaderboardDto = z.infer<typeof LeaderboardDtoSchema>;
