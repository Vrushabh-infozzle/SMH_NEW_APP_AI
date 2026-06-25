import { z } from 'zod';

export const OnboardingGoalDtoSchema = z.object({
  id: z.string(),
  label: z.string(),
});

export const OnboardingPracticeDtoSchema = z.object({
  id: z.string(),
  label: z.string(),
});

export const ExperienceLevelDtoSchema = z.object({
  id: z.string(),
  icon: z.string(),
  title: z.string(),
  description: z.string(),
});

export const GuidanceStyleDtoSchema = z.object({
  id: z.string(),
  icon: z.string(),
  title: z.string(),
  description: z.string(),
});

export const ReminderOptionDtoSchema = z.object({
  id: z.string(),
  icon: z.string(),
  label: z.string(),
});

export const OnboardingConfigDtoSchema = z.object({
  goals: z.array(OnboardingGoalDtoSchema),
  practices: z.array(OnboardingPracticeDtoSchema),
  experience_levels: z.array(ExperienceLevelDtoSchema),
  guidance_styles: z.array(GuidanceStyleDtoSchema),
  reminder_options: z.array(ReminderOptionDtoSchema),
});

export const GuideDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: z.string(),
  blurb: z.string(),
  avatar: z.string(),
});

export const GuidesDtoSchema = z.object({
  guides: z.array(GuideDtoSchema),
});

export type OnboardingConfigDto = z.infer<typeof OnboardingConfigDtoSchema>;
export type GuideDto = z.infer<typeof GuideDtoSchema>;
export type GuidesDto = z.infer<typeof GuidesDtoSchema>;
