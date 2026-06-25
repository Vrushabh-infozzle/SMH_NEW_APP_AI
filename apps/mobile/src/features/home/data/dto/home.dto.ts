import { z } from 'zod';

export const FeaturedDtoSchema = z.object({
  id: z.string(),
  kicker: z.string(),
  title: z.string(),
  subtitle: z.string(),
  duration: z.string(),
  live: z.boolean(),
  image: z.string(),
});

export const ContinueDtoSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    minutes_left: z.number(),
    progress: z.number(),
    image: z.string(),
  })
  .nullable();

export const StatsDtoSchema = z.object({
  member: z.string(),
  magic_score: z.number(),
  magic_coins: z.number(),
});

export const LiveDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  kind: z.string(),
  when: z.string(),
  image: z.string(),
});

export const RecDtoSchema = z.object({
  id: z.string(),
  kicker: z.string(),
  title: z.string(),
  meta: z.string(),
  image: z.string(),
});

export const ActiveChallengeDtoSchema = z
  .object({
    title: z.string(),
    journey_label: z.string(),
    day_label: z.string(),
    progress: z.number(),
  })
  .nullable();

export const HomeFeedDtoSchema = z.object({
  greeting_name: z.string(),
  stats: StatsDtoSchema,
  featured: FeaturedDtoSchema,
  continue: ContinueDtoSchema,
  upcoming_live: z.array(LiveDtoSchema),
  recommended: z.array(RecDtoSchema),
  active_challenge: ActiveChallengeDtoSchema,
});

export type HomeFeedDto = z.infer<typeof HomeFeedDtoSchema>;
