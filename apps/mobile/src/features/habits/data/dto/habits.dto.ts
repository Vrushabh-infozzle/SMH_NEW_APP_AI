import { z } from 'zod';

export const HabitDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  icon: z.string(),
  streak: z.number(),
  done_today: z.boolean(),
  week_dots: z.array(z.boolean()),
});

export const HabitsDtoSchema = z.object({
  habits: z.array(HabitDtoSchema),
});

export const HabitStatDtoSchema = z.object({
  label: z.string(),
  value: z.string(),
});

export const HabitDetailDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  icon: z.string(),
  frequency: z.string(),
  streak: z.number(),
  done_today: z.boolean(),
  grid_days: z.array(z.boolean()),
  stats: z.array(HabitStatDtoSchema),
  notes: z.string(),
  coins_reward: z.number(),
});

export type HabitDto = z.infer<typeof HabitDtoSchema>;
export type HabitsDto = z.infer<typeof HabitsDtoSchema>;
export type HabitStatDto = z.infer<typeof HabitStatDtoSchema>;
export type HabitDetailDto = z.infer<typeof HabitDetailDtoSchema>;
