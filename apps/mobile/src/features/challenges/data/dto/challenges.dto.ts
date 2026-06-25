import { z } from 'zod';

export const ChallengeDayStatusDtoSchema = z.object({
  day: z.number(),
  done: z.boolean(),
});

export const ChallengeRewardDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  detail: z.string(),
  when: z.string(),
  amount: z.number(),
  currency: z.string(),
});

export const ChallengeDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  total_days: z.number(),
  current_day: z.number(),
  days: z.array(ChallengeDayStatusDtoSchema),
  rewards: z.array(ChallengeRewardDtoSchema),
});

export const ChallengeContentItemDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  meta: z.string(),
  image: z.string(),
  done: z.boolean(),
});

export const ChallengeDayDtoSchema = z.object({
  day: z.number(),
  challenge_title: z.string(),
  title: z.string(),
  subtitle: z.string(),
  coins_reward: z.number(),
  items: z.array(ChallengeContentItemDtoSchema),
});

export type ChallengeRewardDto = z.infer<typeof ChallengeRewardDtoSchema>;
export type ChallengeDto = z.infer<typeof ChallengeDtoSchema>;
export type ChallengeContentItemDto = z.infer<typeof ChallengeContentItemDtoSchema>;
export type ChallengeDayDto = z.infer<typeof ChallengeDayDtoSchema>;
