import { z } from 'zod';

export const BreathPatternDtoSchema = z.object({
  inhale_sec: z.number(),
  hold_sec: z.number(),
  exhale_sec: z.number(),
  hold_after_sec: z.number(),
  cycles: z.number(),
});

export const BreathPresetDtoSchema = z.object({
  id: z.enum(['pyramid', 'fire', 'dna', 'pineal', 'custom']),
  name: z.enum(['Pyramid', 'Fire', 'DNA', 'Pineal', 'Custom']),
  title: z.string(),
  description: z.string(),
  icon: z.string(),
  pattern: BreathPatternDtoSchema,
  accent: z.string(),
  image: z.string(),
});

export const BreathPresetsDtoSchema = z.object({
  presets: z.array(BreathPresetDtoSchema),
});

export const BreathSessionLogDtoSchema = z.object({
  preset_id: z.string(),
  cycles_completed: z.number(),
  total_cycles: z.number(),
  duration_sec: z.number(),
  completed_at: z.string(),
});

export const BreathSessionAckDtoSchema = z.object({
  id: z.string(),
  preset_id: z.string(),
  duration_sec: z.number(),
});

export type BreathPatternDto = z.infer<typeof BreathPatternDtoSchema>;
export type BreathPresetDto = z.infer<typeof BreathPresetDtoSchema>;
export type BreathSessionLogDto = z.infer<typeof BreathSessionLogDtoSchema>;
export type BreathSessionAckDto = z.infer<typeof BreathSessionAckDtoSchema>;
