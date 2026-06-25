import { z } from 'zod';

export const MealDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  kcal: z.number(),
  time: z.string(),
  image: z.string(),
});

export const MacroProgressDtoSchema = z.object({
  current: z.number(),
  goal: z.number(),
});

export const MacrosDtoSchema = z.object({
  protein: MacroProgressDtoSchema,
  carbs: MacroProgressDtoSchema,
  fat: MacroProgressDtoSchema,
});

export const NutritionDayDtoSchema = z.object({
  calorie_goal: z.number(),
  calories_consumed: z.number(),
  macros: MacrosDtoSchema,
  meals: z.array(MealDtoSchema),
});

export const LogMealDtoSchema = z.object({
  name: z.string(),
  kcal: z.number(),
  meal_type: z.string(),
  protein: z.number(),
  carbs: z.number(),
  fat: z.number(),
  image: z.string(),
});

export const MealAckDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  kcal: z.number(),
  time: z.string(),
  image: z.string(),
});

export type MealDto = z.infer<typeof MealDtoSchema>;
export type MacroProgressDto = z.infer<typeof MacroProgressDtoSchema>;
export type MacrosDto = z.infer<typeof MacrosDtoSchema>;
export type NutritionDayDto = z.infer<typeof NutritionDayDtoSchema>;
export type LogMealDto = z.infer<typeof LogMealDtoSchema>;
export type MealAckDto = z.infer<typeof MealAckDtoSchema>;
